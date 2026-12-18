import express from "express";
import cors from "cors";
import { send_vote, Outcome } from "./votifier";
const app = express();

app.use(express.json());
app.use(cors());

// 400 when the key can't work with the server, 500 for anything else that failed, as before.
const STATUS: Record<Outcome, number> = { ok: 200, bad_key: 400, refused: 500, timeout: 500, error: 500 };

app.post("/", async (req, res) => {
  res.set({
    "Access-Control-Allow-Credentials": true,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS,PATCH,DELETE,POST,PUT",
    "Access-Control-Allow-Headers":
      "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
  });
  res.header("Access-Control-Allow-Origin", "*");
  const settings = (req.body as any)?.settings ?? {};
  const data = settings.data ?? {};
  try {
    const result = await send_vote({
      key: String(settings.key ?? ""),
      host: String(settings.host ?? "").trim(),
      port: Number(settings.port),
      // v1 calls it the service, v2 serviceName. Callers send `site`, or `service`.
      service: String(data.service || data.site || "votifier-sender"),
      username: String(data.user ?? ""),
      address: String(data.addr || "127.0.0.1"),
      timestamp: new Date().getTime(),
      timeoutMs: 8000,
    });
    return res.status(STATUS[result.outcome]).json({ success: result.outcome === "ok", ...result });
  } catch (e) {
    return res.status(400).json({
      success: false,
      outcome: "error",
      reason: "invalid_request",
      message: "Data provided (host or port) could be invalid",
    });
  }
});

app.get("/", (req, res) => {
  return res.redirect("https://crafty.gg");
});

app.listen(2000, () => {
  console.log("Votifier-sender service started");
});

module.exports = app;
