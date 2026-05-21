export async function sendMetaWhatsAppMessage(to: string, text: string) {
  const response = await fetch("/api/meta/whatsapp/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to, text })
  });

  const data = await response.json().catch(() => ({}));
  return {
    ok: response.ok && data.ok !== false,
    skipped: Boolean(data.skipped),
    error: data.error ?? data.reason ?? data.data?.error?.message ?? ""
  };
}
