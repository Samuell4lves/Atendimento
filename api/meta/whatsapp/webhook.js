import { ingestWhatsappWebhook, verifyMetaSignature } from "../../_shared/whatsapp.js";
import { readRawBody, sendJson, sendText } from "../../_shared/response.js";

export default async function handler(request, response) {
  if (request.method === "GET") {
    const url = new URL(request.url, "http://localhost");
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");

    if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN) {
      return sendText(response, 200, challenge ?? "");
    }

    return sendText(response, 403, "Webhook verification failed");
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return sendJson(response, 405, { error: "Method not allowed" });
  }

  const rawBody = await readRawBody(request);
  const signature = request.headers["x-hub-signature-256"];

  if (!verifyMetaSignature(rawBody, Array.isArray(signature) ? signature[0] : signature)) {
    return sendJson(response, 401, { error: "Invalid Meta signature" });
  }

  const payload = rawBody ? JSON.parse(rawBody) : {};
  const processed = await ingestWhatsappWebhook(payload);
  return sendJson(response, 200, { ok: true, processed });
}
