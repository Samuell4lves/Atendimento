import { spawn } from "node:child_process";
import { startApiServer } from "./local-api-server.js";

startApiServer();

const vite = spawn("vite", ["--host", "0.0.0.0"], {
  stdio: "inherit",
  shell: true
});

vite.on("exit", (code) => {
  process.exit(code ?? 0);
});
