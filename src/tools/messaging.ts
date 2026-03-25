import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getBot } from "../telegram/client.js";

const chatIdSchema = z
  .union([z.number().int(), z.string()])
  .describe("Chat ID (integer) or @username (string)");

export function registerMessagingTools(server: McpServer): void {
  server.tool(
    "send_message",
    "Send a text message to a Telegram chat or user",
    {
      chat_id: chatIdSchema,
      text: z
        .string()
        .min(1)
        .max(4096)
        .describe("Message text (max 4096 characters)"),
      parse_mode: z
        .enum(["HTML", "Markdown", "MarkdownV2"])
        .optional()
        .describe("Text formatting mode"),
      disable_notification: z
        .boolean()
        .optional()
        .describe("Send silently without a notification sound"),
    },
    async ({ chat_id, text, parse_mode, disable_notification }) => {
      try {
        const bot = getBot();
        const msg = await bot.api.sendMessage(chat_id, text, {
          ...(parse_mode && { parse_mode }),
          ...(disable_notification !== undefined && { disable_notification }),
        });
        return { content: [{ type: "text", text: JSON.stringify(msg, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error sending message: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "edit_message",
    "Edit the text of an existing message sent by the bot",
    {
      chat_id: chatIdSchema,
      message_id: z.number().int().describe("ID of the message to edit"),
      text: z.string().min(1).max(4096).describe("New message text"),
      parse_mode: z
        .enum(["HTML", "Markdown", "MarkdownV2"])
        .optional()
        .describe("Text formatting mode"),
    },
    async ({ chat_id, message_id, text, parse_mode }) => {
      try {
        const bot = getBot();
        const msg = await bot.api.editMessageText(chat_id, message_id, text, {
          ...(parse_mode && { parse_mode }),
        });
        return { content: [{ type: "text", text: JSON.stringify(msg, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error editing message: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "delete_message",
    "Delete a message in a chat (the bot must be an admin, or the message must be from the bot itself)",
    {
      chat_id: chatIdSchema,
      message_id: z.number().int().describe("ID of the message to delete"),
    },
    async ({ chat_id, message_id }) => {
      try {
        const bot = getBot();
        await bot.api.deleteMessage(chat_id, message_id);
        return {
          content: [{ type: "text", text: `Message ${message_id} deleted from chat ${chat_id}.` }],
        };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error deleting message: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "forward_message",
    "Forward a message from one chat to another",
    {
      to_chat_id: z
        .union([z.number().int(), z.string()])
        .describe("Destination chat ID or @username"),
      from_chat_id: z
        .union([z.number().int(), z.string()])
        .describe("Source chat ID or @username"),
      message_id: z.number().int().describe("ID of the message to forward"),
      disable_notification: z
        .boolean()
        .optional()
        .describe("Forward silently without a notification sound"),
    },
    async ({ to_chat_id, from_chat_id, message_id, disable_notification }) => {
      try {
        const bot = getBot();
        const msg = await bot.api.forwardMessage(
          to_chat_id,
          from_chat_id,
          message_id,
          { ...(disable_notification !== undefined && { disable_notification }) }
        );
        return { content: [{ type: "text", text: JSON.stringify(msg, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error forwarding message: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );

  server.tool(
    "send_photo",
    "Send a photo to a Telegram chat using a public URL",
    {
      chat_id: chatIdSchema,
      photo_url: z.string().url().describe("Publicly accessible URL of the photo"),
      caption: z
        .string()
        .max(1024)
        .optional()
        .describe("Photo caption (max 1024 characters)"),
    },
    async ({ chat_id, photo_url, caption }) => {
      try {
        const bot = getBot();
        const msg = await bot.api.sendPhoto(chat_id, photo_url, {
          ...(caption && { caption }),
        });
        return { content: [{ type: "text", text: JSON.stringify(msg, null, 2) }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `Error sending photo: ${error instanceof Error ? error.message : String(error)}` }],
        };
      }
    }
  );
}
