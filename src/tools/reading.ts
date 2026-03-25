import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getBot } from "../telegram/client.js";

const chatIdSchema = z
  .union([z.number().int(), z.string()])
  .describe("Chat ID (integer) or @username (string)");

// Session-scoped offset so the same process avoids re-delivering old updates.
let updateOffset = 0;

export function registerReadingTools(server: McpServer): void {
  server.tool(
    "get_me",
    "Get information about the bot itself — name, username, and Telegram ID",
    {},
    async () => {
      try {
        const bot = getBot();
        const me = await bot.api.getMe();
        return { content: [{ type: "text", text: JSON.stringify(me, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error fetching bot info: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "get_chat",
    "Get details about a chat, group, supergroup, or channel (title, type, description, member count, etc.)",
    { chat_id: chatIdSchema },
    async ({ chat_id }) => {
      try {
        const bot = getBot();
        const chat = await bot.api.getChat(chat_id);
        return { content: [{ type: "text", text: JSON.stringify(chat, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error fetching chat: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "get_updates",
    "Fetch incoming messages and events for the bot. Automatically tracks the offset to avoid returning duplicates.",
    {
      limit: z
        .number()
        .int()
        .min(1)
        .max(100)
        .default(20)
        .describe("Maximum number of updates to return (1–100, default 20)"),
      reset_offset: z
        .boolean()
        .default(false)
        .describe("Reset the offset to 0 and re-read all pending updates"),
    },
    async ({ limit, reset_offset }) => {
      try {
        const bot = getBot();
        if (reset_offset) {
          updateOffset = 0;
        }
        const updates = await bot.api.getUpdates({ offset: updateOffset, limit });
        if (updates.length > 0) {
          updateOffset = updates[updates.length - 1].update_id + 1;
        }
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ count: updates.length, next_offset: updateOffset, updates }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error fetching updates: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "get_chat_member_count",
    "Get the total number of members in a chat or channel",
    { chat_id: chatIdSchema },
    async ({ chat_id }) => {
      try {
        const bot = getBot();
        const count = await bot.api.getChatMemberCount(chat_id);
        return {
          content: [
            { type: "text", text: JSON.stringify({ chat_id, member_count: count }, null, 2) },
          ],
        };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error fetching member count: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "get_chat_member",
    "Get information about a specific member of a chat — their status, permissions, and profile",
    {
      chat_id: chatIdSchema,
      user_id: z.number().int().describe("Telegram user ID to look up"),
    },
    async ({ chat_id, user_id }) => {
      try {
        const bot = getBot();
        const member = await bot.api.getChatMember(chat_id, user_id);
        return { content: [{ type: "text", text: JSON.stringify(member, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error fetching chat member: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );
}
