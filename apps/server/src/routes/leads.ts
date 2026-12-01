import { Router } from "express";
import prisma from "../db";
import { authenticateAdmin } from "../middleware/auth";
import { createRateLimiter, escapeHtml } from "../middleware/security";

const router = Router();
const leadSubmitLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: "Juda köp ariza yuborildi. Biroz kutib qayta urining.",
});

// --- PUBLIC ---
// POST /api/leads - Create a new lead from the website contact form
router.post("/", leadSubmitLimiter, async (req, res) => {
  try {
    const { name, phone, course } = req.body;

    if (!name || !String(name).trim() || !phone || !String(phone).trim()) {
      return res.status(400).json({ error: "Ism va telefon raqami majburiy" });
    }

    const cleanName = String(name).trim().slice(0, 120);
    const cleanPhone = String(phone).trim().slice(0, 40);
    const cleanCourse = String(course || "Nomaʼlum").trim().slice(0, 120);

    const lead = await prisma.lead.create({
      data: { name: cleanName, phone: cleanPhone, course: cleanCourse },
    });

    // Send to Telegram using admin DB settings or env config
    try {
      const tgSettings = await prisma.siteSettings.findMany({
        where: { key: { in: ["tg_bot_token", "tg_chat_id"] } },
      });
      const tgMap: Record<string, string> = {};
      for (const s of tgSettings) {
        if (s.value?.trim()) tgMap[s.key] = s.value.trim();
      }
      const botToken = tgMap.tg_bot_token || process.env.TG_BOT_TOKEN || "";
      const chatId = tgMap.tg_chat_id || process.env.TG_CHAT_ID || "";

      if (process.env.NODE_ENV !== "test") {
        if (!botToken || !chatId) {
          console.warn(
            "Telegram TG_BOT_TOKEN or TG_CHAT_ID is not configured. Lead saved to DB only."
          );
        } else {
          const message = `🔔 <b>Saytdan yangi mijoz!</b>\n\n👤 Ism: ${escapeHtml(
            cleanName
          )}\n📞 Tel: ${escapeHtml(cleanPhone)}\n📚 Yönaliş: ${escapeHtml(cleanCourse)}`;

          const chatIds = chatId
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean);

          for (const targetChatId of chatIds) {
            const tgRes = await fetch(
              `https://api.telegram.org/bot${botToken}/sendMessage`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  chat_id: targetChatId,
                  text: message,
                  parse_mode: "HTML",
                }),
              }
            );
            const tgData = await tgRes.json().catch(() => null);
            if (!tgRes.ok || !tgData?.ok) {
              console.error(
                `Telegram API error for chat ${targetChatId}:`,
                tgData || tgRes.statusText
              );
            }
          }
        }
      }
    } catch (tgError) {
      console.error("Failed to send telegram message:", tgError);
    }

    res.json({ success: true, lead });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- ADMIN (PROTECTED) ---
// GET /api/leads - Get all leads
router.get("/", authenticateAdmin, async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" }
    });
    res.json(leads);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/leads/:id - Update lead status
router.put("/:id", authenticateAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid lead ID" });
  try {
    const { status } = req.body;
    const lead = await prisma.lead.update({
      where: { id },
      data: { status: String(status || "Körildi") },
    });
    res.json(lead);
  } catch (error: any) {
    if (error?.code === "P2025") return res.status(404).json({ error: "Lead not found" });
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/leads/:id
router.delete("/:id", authenticateAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid lead ID" });
  try {
    await prisma.lead.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    if (error?.code === "P2025") return res.status(404).json({ error: "Lead not found" });
    res.status(500).json({ error: error.message });
  }
});

export default router;
