import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getBot } from "../telegram/client.js";

export function registerChatResources(server: McpServer): void {
  server.resource(
    "telegram-chat",
    new ResourceTemplate("telegram://chat/{chat_id}", { list: undefined }),
    async (uri, { chat_id }) => {
      try {
        const bot = getBot();
        // URI template variables arrive as strings — resolve to number if numeric
        const rawId = chat_id as string;
        const resolvedId: number | string = /^-?\d+$/.test(rawId)
          ? parseInt(rawId, 10)
          : rawId;
        const chat = await bot.api.getChat(resolvedId);
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(chat, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "text/plain",
              text: `Error fetching chat: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
        };
      }
    }
  );
}
