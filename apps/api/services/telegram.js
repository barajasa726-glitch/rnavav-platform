import TelegramBot from "node-telegram-bot-api";

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

let bot = null;

function getBot() {
  if (!token) return null;
  if (!bot) bot = new TelegramBot(token, { polling: false });
  return bot;
}

export async function notifyLogin({ email, role }) {
  const b = getBot();
  if (!b || !chatId) return;
  const msg = `🤖 RNAVAV\n✅ Login detectado\n👤 ${email}\n🔐 ${role}\n🕒 ${new Date().toISOString()}`;
  await b.sendMessage(chatId, msg);
}
