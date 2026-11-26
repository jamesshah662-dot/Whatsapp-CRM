# JamesCode CRM

> Self-hostable WhatsApp Business CRM built on Next.js 16 and Supabase —
> shared inbox, contacts, Kanban sales pipelines (`INR` default),
> template broadcasts, visual interactive flows, no-code automations,
> local Ollama AI + Knowledge Base, public REST API (`/api/v1`), and an
> MCP server.
>
> Built on the MIT-licensed [`ArnasDon/wacrm`](https://github.com/ArnasDon/wacrm) foundation.

## Configured Instance Defaults

- **Brand:** `JamesCode CRM` (`en` primary UI; `es`, `ko`, `pt` locales included).
- **Database & Storage:** Dedicated Supabase project in `ap-south-1` (`jamescode-wacrm`), schema migrations `001`–`061` applied (`pgvector` + RLS + storage buckets `avatars`, `flow-media`, `chat-media`).
- **Default Currency:** `INR` (`₹`) across accounts, deals, and automation-created deals (`migration 061`).
- **Storage Efficiency:** `mirror_inbound_media` defaults to `false` (`migration 061` + Settings UI) to preserve Supabase free-tier storage.
- **Prioritized Flows & Automations:** Interactive **Product & service menu + FAQ** (`sales_menu`) starter flow prioritized alongside `welcome_menu`, `faq_bot`, and `lead_capture`, plus all automation templates and AI Knowledge Base enabled.
- **AI Assistant:** Pre-configured for free local **Ollama** (`OpenAI-compatible API` at `http://127.0.0.1:11434/v1` via `AI_PROVIDER_ALLOWED_PRIVATE_HOSTS`), while keeping OpenAI and Anthropic BYOK support available for SaaS/commercial use.
- **Safe Template Testing:** `WHATSAPP_TEMPLATES_DRY_RUN=true` by default in `.env.local.example` so template UI workflows can be tested before live Meta WABA submission.
- **External Cron:** `.github/workflows/automation-cron.yml` pings `/api/automations/cron` and `/api/flows/cron` every 5 minutes using `x-cron-secret`.
- **MCP Integration:** Built-in [`mcp-server/`](./mcp-server) wrapper for Antigravity, Claude Desktop, and Cursor.

## Local Desktop Quick Start

See **[`LOCAL_SETUP_AND_LAUNCH_GUIDE.md`](./LOCAL_SETUP_AND_LAUNCH_GUIDE.md)** for the complete step-by-step guide covering:

1. macOS Terminal & Antigravity setup (`localhost:3000`)
2. Local Ollama + AI Knowledge Base setup
3. MCP Server setup for Antigravity / Claude / Cursor
4. Meta WhatsApp Cloud API setup from scratch (and local webhook tunneling)
5. **Anti-Ban & Existing Phone Number Migration Safeguards**
6. External Cron Pinger setup & Vercel Phase 2 SaaS launch checklist

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open <http://localhost:3000>.

## Additional Documentation

- [`LOCAL_SETUP_AND_LAUNCH_GUIDE.md`](./LOCAL_SETUP_AND_LAUNCH_GUIDE.md) — full JamesCode CRM setup, Meta anti-ban rules, Ollama, MCP & launch playbook
- [`docs/multi-waba.md`](./docs/multi-waba.md) — connecting multiple WhatsApp Business Accounts
- [`docs/public-api.md`](./docs/public-api.md) — REST API (`/api/v1`) and webhook signatures
- [`docs/mcp.md`](./docs/mcp.md) and [`mcp-server/README.md`](./mcp-server/README.md) — MCP server tools and safety guards
- [`docs/auth-emails.md`](./docs/auth-emails.md) — Supabase Auth redirect URL configuration
- [`docs/whatsapp-connection-troubleshooting.md`](./docs/whatsapp-connection-troubleshooting.md) — Meta error codes & troubleshooting

## License

[MIT](./LICENSE) — original template copyright (c) 2026 Arnas Donauskas.
