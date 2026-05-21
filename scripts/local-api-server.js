import http from "node:http";
import { loadLocalEnv } from "../api/_shared/env.js";
import webhookHandler from "../api/meta/whatsapp/webhook.js";
import sendHandler from "../api/meta/whatsapp/send.js";

loadLocalEnv();

const port = Number(process.env.ATENDIMENTO_API_PORT || 3001);

function notFound(_request, response) {
  response.statusCode = 404;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.end(JSON.stringify({ error: "Not found" }));
}

export function startApiServer() {
  const server = http.createServer((request, response) => {
    try {
      const pathname = new URL(request.url ?? "/", `http://${request.headers.host}`).pathname;
      if (pathname === "/api/meta/whatsapp/webhook") return void webhookHandler(request, response).catch((error) => {
        response.statusCode = 500;
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.end(JSON.stringify({ error: error instanceof Error ? error.message : "Erro interno" }));
      });
      if (pathname === "/api/meta/whatsapp/send") return void sendHandler(request, response).catch((error) => {
        response.statusCode = 500;
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.end(JSON.stringify({ error: error instanceof Error ? error.message : "Erro interno" }));
      });
      return notFound(request, response);
    } catch (error) {
      response.statusCode = 500;
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.end(JSON.stringify({ error: error instanceof Error ? error.message : "Erro interno" }));
    }
  });

  server.listen(port, () => {
    console.log(`Atendimento API rodando em http://localhost:${port}`);
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startApiServer();
}
