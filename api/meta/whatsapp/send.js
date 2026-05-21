import { sendWhatsappText } from "../../_shared/whatsapp.js";
import { readJsonBody, sendJson } from "../../_shared/response.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { error: "Method not allowed" });
  }

  const body = await readJsonBody(request);
  if (!body.to || !body.text) {
    return sendJson(response, 400, { error: "Informe to e text." });
  }

  const result = await sendWhatsappText({ to: body.to, text: body.text });
  return sendJson(response, result.ok || result.skipped ? 200 : 502, result);
}
