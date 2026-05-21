import crypto from "node:crypto";
import { getSupabaseAdmin } from "./supabase-admin.js";

const WORKSPACE_ID = process.env.ATENDIMENTO_WORKSPACE_ID || "clinica-rosa";
const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v25.0";

function digitsOnly(value = "") {
  return String(value).replace(/\D/g, "");
}

function initialsFromName(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "CL";
}

function formatPhone(phone) {
  const digits = digitsOnly(phone);
  return digits ? `+${digits}` : phone;
}

function getMessageText(message) {
  if (message.type === "text") return message.text?.body ?? "";
  if (message.type === "button") return message.button?.text ?? "";
  if (message.type === "interactive") {
    return message.interactive?.button_reply?.title ?? message.interactive?.list_reply?.title ?? "[Mensagem interativa]";
  }
  return `[${message.type || "mensagem"} recebida]`;
}

export function verifyMetaSignature(rawBody, signatureHeader) {
  const appSecret = process.env.META_APP_SECRET || "";
  if (!appSecret) return true;
  if (!signatureHeader?.startsWith("sha256=")) return false;

  const expected = `sha256=${crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex")}`;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
}

async function getWhatsappChannel(supabase, phoneNumberId) {
  if (phoneNumberId) {
    const byExternalId = await supabase
      .from("ad_channels")
      .select("id")
      .eq("workspace_id", WORKSPACE_ID)
      .eq("external_account_id", phoneNumberId)
      .maybeSingle();
    if (byExternalId.data?.id) return byExternalId.data.id;
  }

  const fallback = await supabase
    .from("ad_channels")
    .select("id")
    .eq("workspace_id", WORKSPACE_ID)
    .eq("key", "wa")
    .maybeSingle();

  return fallback.data?.id ?? "clinica-rosa-wa";
}

async function findOrCreateContact(supabase, message, channelId) {
  const waId = message.from;
  const waDigits = digitsOnly(waId);
  const profileName = message.profile?.name || `WhatsApp ${waDigits.slice(-4)}`;

  const contacts = await supabase
    .from("ad_contacts")
    .select("id,phone,tags")
    .eq("workspace_id", WORKSPACE_ID);

  if (contacts.error) throw contacts.error;

  const existing = (contacts.data ?? []).find((contact) => digitsOnly(contact.phone).endsWith(waDigits) || waDigits.endsWith(digitsOnly(contact.phone)));
  if (existing) {
    await supabase
      .from("ad_contacts")
      .update({ channel_id: channelId, last_interaction_at: new Date().toISOString() })
      .eq("id", existing.id);
    return existing.id;
  }

  const id = `wa-${waDigits}`;
  const insert = await supabase
    .from("ad_contacts")
    .upsert({
      id,
      workspace_id: WORKSPACE_ID,
      name: profileName,
      initials: initialsFromName(profileName),
      phone: formatPhone(waId),
      email: "",
      channel_id: channelId,
      status: "lead",
      origin: "WhatsApp",
      interest: "Novo atendimento via WhatsApp",
      notes: "",
      tags: ["WhatsApp", "Novo lead"],
      color: "linear-gradient(135deg, #22c55e, #15803d)",
      last_interaction_at: new Date().toISOString()
    })
    .select("id")
    .single();

  if (insert.error) throw insert.error;
  return insert.data.id;
}

async function findOrCreateConversation(supabase, contactId, channelId, preview, phoneNumberId) {
  const existing = await supabase
    .from("ad_conversations")
    .select("id")
    .eq("workspace_id", WORKSPACE_ID)
    .eq("contact_id", contactId)
    .neq("status", "resolved")
    .neq("status", "lost")
    .order("last_message_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing.error) throw existing.error;
  if (existing.data?.id) return existing.data.id;

  const id = `${contactId}-${Date.now()}`;
  const insert = await supabase
    .from("ad_conversations")
    .insert({
      id,
      workspace_id: WORKSPACE_ID,
      contact_id: contactId,
      channel_id: channelId,
      section: "Nao lidas",
      status: "ai-attending",
      ai_state: "active",
      preview,
      unread_count: 1,
      next_action: "Responder novo atendimento do WhatsApp",
      last_message_at: new Date().toISOString(),
      appointment_label: null
    })
    .select("id")
    .single();

  if (insert.error) throw insert.error;

  if (phoneNumberId) {
    await supabase
      .from("ad_channels")
      .update({ external_account_id: phoneNumberId })
      .eq("id", channelId);
  }

  return insert.data.id;
}

export async function ingestWhatsappWebhook(payload) {
  const supabase = getSupabaseAdmin();
  const results = [];

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value ?? {};
      const phoneNumberId = value.metadata?.phone_number_id ?? "";
      const channelId = await getWhatsappChannel(supabase, phoneNumberId);
      const contactsByWaId = new Map((value.contacts ?? []).map((contact) => [contact.wa_id, contact]));

      for (const message of value.messages ?? []) {
        const contactProfile = contactsByWaId.get(message.from);
        const enrichedMessage = { ...message, profile: contactProfile?.profile };
        const text = getMessageText(enrichedMessage);
        const contactId = await findOrCreateContact(supabase, enrichedMessage, channelId);
        const conversationId = await findOrCreateConversation(supabase, contactId, channelId, text, phoneNumberId);
        const sentAt = message.timestamp ? new Date(Number(message.timestamp) * 1000).toISOString() : new Date().toISOString();

        const messageInsert = await supabase.from("ad_messages").insert({
          conversation_id: conversationId,
          kind: "in",
          sender_name: contactProfile?.profile?.name || "Cliente",
          body: text,
          sent_at: sentAt,
          metadata: {
            provider: "meta-whatsapp",
            wa_message_id: message.id,
            phone_number_id: phoneNumberId,
            raw_type: message.type
          }
        });
        if (messageInsert.error) throw messageInsert.error;

        await supabase
          .from("ad_conversations")
          .update({
            section: "Nao lidas",
            status: "ai-attending",
            ai_state: "active",
            preview: text,
            unread_count: 1,
            last_message_at: sentAt
          })
          .eq("id", conversationId);

        await supabase.from("ad_terminal_events").insert({
          workspace_id: WORKSPACE_ID,
          level: "info",
          text: `Mensagem de WhatsApp recebida: ${text}`,
          happened_at: sentAt,
          metadata: { conversation_id: conversationId, contact_id: contactId, phone_number_id: phoneNumberId }
        });

        results.push({ conversationId, contactId, text });
      }
    }
  }

  return results;
}

export async function sendWhatsappText({ to, text }) {
  const accessToken = process.env.META_WHATSAPP_TOKEN || "";
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID || "";

  if (!accessToken || !phoneNumberId) {
    return {
      ok: false,
      skipped: true,
      reason: "Meta WhatsApp nao configurado no backend."
    };
  }

  const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: digitsOnly(to),
      type: "text",
      text: {
        preview_url: false,
        body: text
      }
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { ok: false, status: response.status, data };
  }

  return { ok: true, status: response.status, data };
}
