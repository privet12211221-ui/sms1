import express from "express";
import { createServer as createViteServer } from "vite";
import twilio from "twilio";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface SentMessage {
  id: string;
  to: string;
  body: string;
  status: string;
  timestamp: string;
}

const sentMessages: SentMessage[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Twilio Client Helper
  const getTwilioClient = () => {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;

    if (!sid || !token || !from) {
      throw new Error("Twilio credentials not configured. Please set them in environment variables.");
    }
    return { client: twilio(sid, token), from };
  };

  // API Route: Send SMS
  // Usage: GET /api/send?key=YOUR_KEY&to=+123456789&message=Hello
  // Or: POST /api/send { "key": "...", "to": "...", "message": "..." }
  const handleSendRequest = async (req: express.Request, res: express.Response) => {
    const key = req.query.key || req.body.key;
    const to = req.query.to || req.body.to;
    const message = req.query.message || req.body.message || req.body.body;

    // Check API Key
    const expectedKey = process.env.GATEWAY_API_KEY;
    if (expectedKey && key !== expectedKey) {
      return res.status(401).json({ success: false, error: "Invalid API Key" });
    }

    if (!to || !message) {
      return res.status(400).json({ success: false, error: "Missing 'to' or 'message' parameter" });
    }

    try {
      const { client, from } = getTwilioClient();
      const result = await client.messages.create({
        body: message as string,
        from: from as string,
        to: to as string,
      });

      const newMessage: SentMessage = {
        id: result.sid,
        to: to as string,
        body: message as string,
        status: result.status,
        timestamp: new Date().toISOString(),
      };
      sentMessages.unshift(newMessage);

      res.json({ success: true, sid: result.sid });
    } catch (error: any) {
      console.error("SMS Error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  };

  app.get("/api/send", handleSendRequest);
  app.post("/api/send", handleSendRequest);

  // API Route: Get History
  app.get("/api/history", (req, res) => {
    res.json(sentMessages);
  });

  // API Route: Check Config
  app.get("/api/config", (req, res) => {
    res.json({
      twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER),
      apiKeyRequired: !!process.env.GATEWAY_API_KEY
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
