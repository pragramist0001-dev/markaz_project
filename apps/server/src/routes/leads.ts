import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateAdmin } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const TELEGRAM_BOT_TOKEN = "8800307644:AAG8_jEGLZLaYvJm2OnyqUjMwkUpjb07dq8";

// --- PUBLIC ---
// POST /api/leads - Create a new lead from the website contact form
router.post("/", async (req, res) => {
  try {
    const { name, phone, course } = req.body;
    
    if (!name || !phone) {
      return res.status(400).json({ error: "Ism va telefon raqami majburiy" });
    }

    const lead = await prisma.lead.create({
      data: { name, phone, course: course || "Noma'lum" }
    });

    // Send to Telegram
    try {
      const chatId = "6687531628";
      
      if (chatId) {
        const message = `🔔 <b>Saytdan yangi mijoz!</b>\n\n👤 Ism: ${name}\n📞 Tel: ${phone}\n📚 Yo'nalish: ${course || "Kiritilmagan"}`;
        
        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: "HTML"
          })
        });
      } else {
        console.warn("Telegram Chat ID is not configured. Could not send telegram message.");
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
  try {
    const id = parseInt(req.params.id as string);
    const { status } = req.body;
    
    const lead = await prisma.lead.update({
      where: { id },
      data: { status }
    });
    res.json(lead);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/leads/:id
router.delete("/:id", authenticateAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string);
    await prisma.lead.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
