import { Bot } from "grammy";
import { config } from "../config.js";

let _bot: Bot | null = null;

/**
 * Returns the singleton grammY Bot instance.
 * The Bot is created lazily on first use.
 */
export function getBot(): Bot {
  if (!_bot) {
    _bot = new Bot(config.TELEGRAM_BOT_TOKEN);
  }
  return _bot;
}
