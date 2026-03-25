import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerMessagingTools } from "./tools/messaging.js";
import { registerReadingTools } from "./tools/reading.js";
import { registerChatResources } from "./resources/chat.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "telegram-mcp-server",
    version: "1.0.0",
  });

  registerMessagingTools(server);
  registerReadingTools(server);
  registerChatResources(server);

  return server;
}
