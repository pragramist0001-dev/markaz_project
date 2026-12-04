import prisma from "../db";

function cleanConfigValue(val?: string | null): string {
  if (!val) return "";
  return val.trim().replace(/^['"]|['"]$/g, "").trim();
}

export interface TelegramConfigResult {
  botToken: string;
  chatId: string;
  source: "db" | "env" | "none";
}

export async function resolveTelegramConfig(override?: {
  botToken?: string;
  chatId?: string;
}): Promise<TelegramConfigResult> {
  const tgSettings = await prisma.siteSettings.findMany({
    where: { key: { in: ["tg_bot_token", "tg_chat_id"] } },
  });
  const tgMap: Record<string, string> = {};
  for (const s of tgSettings) {
    const cleaned = cleanConfigValue(s.value);
    if (cleaned) tgMap[s.key] = cleaned;
  }

  const overrideToken = cleanConfigValue(override?.botToken);
  const overrideChat = cleanConfigValue(override?.chatId);
  const envToken = cleanConfigValue(process.env.TG_BOT_TOKEN);
  const envChat = cleanConfigValue(process.env.TG_CHAT_ID);

  const botToken = overrideToken || tgMap.tg_bot_token || envToken;
  const chatId = overrideChat || tgMap.tg_chat_id || envChat;

  let source: "db" | "env" | "none" = "none";
  if (botToken && chatId) {
    source = overrideToken || tgMap.tg_bot_token ? "db" : "env";
  }

  return { botToken, chatId, source };
}

export interface TelegramSendResult {
  ok: boolean;
  sentCount: number;
  errors: string[];
  source: "db" | "env" | "none";
}

export async function sendTelegramHtml(
  htmlMessage: string,
  override?: { botToken?: string; chatId?: string }
): Promise<TelegramSendResult> {
  const { botToken, chatId, source } = await resolveTelegramConfig(override);

  if (!botToken || !chatId) {
    return {
      ok: false,
      sentCount: 0,
      errors: ["TG_BOT_TOKEN yoki TG_CHAT_ID sozlanmagan"],
      source: "none",
    };
  }

  const chatIds = chatId
    .split(/[\s,]+/)
    .map((id) => id.trim())
    .filter(Boolean);

  let sentCount = 0;
  const errors: string[] = [];

  for (const targetChatId of chatIds) {
    try {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: targetChatId,
            text: htmlMessage,
            parse_mode: "HTML",
          }),
          signal: AbortSignal.timeout(6000),
        }
      );

      const tgData = (await tgRes.json().catch(() => null)) as
        | { ok?: boolean; description?: string }
        | null;

      if (tgRes.ok && tgData?.ok) {
        sentCount += 1;
      } else {
        const desc = tgData?.description || tgRes.statusText || `HTTP ${tgRes.status}`;
        errors.push(`Chat ${targetChatId}: ${desc}`);
      }
    } catch (err: any) {
      errors.push(`Chat ${targetChatId}: ${err?.message || "Tarmoq xatosi"}`);
    }
  }

  return {
    ok: sentCount > 0 && errors.length === 0,
    sentCount,
    errors,
    source,
  };
}
