# telegram-mcp-server

A **Model Context Protocol (MCP)** server that exposes [Telegram Bot API](https://core.telegram.org/bots/api) tools and resources to AI assistants such as Claude Desktop, Cursor, and VS Code Copilot.

Built with TypeScript, [grammY](https://grammy.dev/), and the official [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk). Runs over `stdio` transport — the standard for local desktop AI clients.

## Features

- **Send messages** — send, edit, delete, and forward messages
- **Read updates** — poll bot updates with automatic offset tracking
- **Chat information** — inspect chats, users, and member counts
- **Photo sending** — send images from URLs
- **Docker support** — multi-stage Dockerfile for production deployments
- **Type-safe** — strict TypeScript with zod environment validation

## Prerequisites

- [Node.js](https://nodejs.org/) >= 20
- A [Telegram Bot token](https://core.telegram.org/bots#botfather) from [@BotFather](https://t.me/botfather)

## Quick Start

1. **Clone and install**

   ```bash
   git clone https://github.com/enoch-sit/telegram-mcp-server.git
   cd telegram-mcp-server
   npm install
   npm run build
   ```

2. **Set environment variables**

   ```bash
   cp .env.example .env
   # Edit .env and set TELEGRAM_BOT_TOKEN=your_token_here
   ```

3. **Run**

   ```bash
   TELEGRAM_BOT_TOKEN=your_token_here npm start
   ```

## Claude Desktop Configuration

Add to your `claude_desktop_config.json` (location: `~/Library/Application Support/Claude/` on macOS, `%APPDATA%\Claude\` on Windows):

```json
{
  "mcpServers": {
    "telegram": {
      "command": "node",
      "args": ["/absolute/path/to/telegram-mcp-server/dist/index.js"],
      "env": {
        "TELEGRAM_BOT_TOKEN": "your_bot_token_here"
      }
    }
  }
}
```

## VS Code / Cursor Configuration

Add to your `.vscode/mcp.json` or user `settings.json`:

```json
{
  "mcp": {
    "servers": {
      "telegram": {
        "type": "stdio",
        "command": "node",
        "args": ["dist/index.js"],
        "env": {
          "TELEGRAM_BOT_TOKEN": "your_bot_token_here"
        }
      }
    }
  }
}
```

## Docker

### Build and run

```bash
docker build -t telegram-mcp-server .
docker run -e TELEGRAM_BOT_TOKEN=your_token_here telegram-mcp-server
```

### Docker Compose

```bash
# Copy and fill in your token
cp .env.example .env
docker compose up
```

## Available Tools

| Tool | Description |
|---|---|
| `send_message` | Send a text message to a chat or user |
| `edit_message` | Edit the text of an existing bot message |
| `delete_message` | Delete a message from a chat |
| `forward_message` | Forward a message to another chat |
| `send_photo` | Send a photo from a URL |
| `get_me` | Get the bot's own info (name, username, ID) |
| `get_chat` | Get chat/channel/group details |
| `get_updates` | Fetch pending bot updates (auto offset tracking) |
| `get_chat_member_count` | Get the member count of a chat |
| `get_chat_member` | Get info about a specific member of a chat |

## Available Resources

| URI Pattern | Description |
|---|---|
| `telegram://chat/{chat_id}` | Chat metadata (title, type, description, etc.) |

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `TELEGRAM_BOT_TOKEN` | **Yes** | — | Bot token from [@BotFather](https://t.me/botfather) |
| `LOG_LEVEL` | No | `info` | Logging level: `debug`, `info`, `warn`, `error` |

## Development

```bash
npm run dev     # Run with tsx (no build step required)
npm run build   # Compile TypeScript → dist/
npm run lint    # Run ESLint
npm run clean   # Remove dist/
```

## Project Structure

```
src/
├── index.ts              # Entry point — wires StdioServerTransport
├── server.ts             # MCP server factory — registers tools + resources
├── config.ts             # Environment variable loading + validation (zod)
├── telegram/
│   └── client.ts         # grammY Bot singleton
├── tools/
│   ├── messaging.ts      # send, edit, delete, forward, photo tools
│   └── reading.ts        # get_me, get_chat, get_updates, member tools
└── resources/
    └── chat.ts           # telegram://chat/{id} resource
```

## Getting a Bot Token

1. Open Telegram and start a chat with [@BotFather](https://t.me/botfather)
2. Send `/newbot` and follow the prompts
3. Copy the token provided (format: `123456789:ABCdefGhIJKlmNopQRsTUVwxyZ`)
4. Set it as `TELEGRAM_BOT_TOKEN` in your environment

## License

MIT
