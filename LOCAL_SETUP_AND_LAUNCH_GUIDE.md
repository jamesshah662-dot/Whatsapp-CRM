# JamesCode CRM — Local Setup, Anti-Ban & Launch Guide

This guide walks step-by-step from running **JamesCode CRM** on your **macOS Desktop (Terminal + Antigravity)** against your new dedicated **Supabase (`ap-south-1`)** project, through connecting **Ollama**, **MCP**, and **Meta WhatsApp Cloud API** safely without risking your WhatsApp number, and finally deploying to **Vercel** when you are ready for production or commercial resale.

---

## What Is Already Done in Your Workspace & Supabase

1. **Dedicated Supabase Project (`ap-south-1`):**
   - Project name: `jamescode-wacrm` (`ref`: `ingatbnqytxbenwrwvfd`, URL: `https://ingatbnqytxbenwrwvfd.supabase.co`).
   - All upstream migrations (`001`–`060`) plus `061_jamescode_defaults.sql` (`INR` default currency + `mirror_inbound_media = FALSE` default) have been applied and verified.
   - Auth is pre-configured for local development (`Site URL`: `http://localhost:3000`, redirect allowlist `http://localhost:3000/**`, email auto-confirm enabled).
2. **Codebase Customizations (`/home/user/Whatsapp-CRM`):**
   - Branded as **JamesCode CRM** across metadata, sidebar, locales (`en`, `es`, `ko`, `pt`), and invite fallback.
   - Default currency set to **`INR` (`₹`)** in DB, `src/lib/currency.ts`, and automation deal creation.
   - Media mirroring (`mirror_inbound_media`) defaults to **OFF** to protect Supabase free-tier storage.
   - New prioritized **Product & service menu + FAQ (`sales_menu`)** interactive flow template added at the top of the Flows gallery alongside `welcome_menu`, `faq_bot`, and `lead_capture`.
   - `Settings → AI Assistant` pre-set for local **Ollama** (`OpenAI-compatible API`, `http://127.0.0.1:11434/v1`).
   - External cron workflow created at `.github/workflows/automation-cron.yml`.

---

## 1. Run Locally on macOS (Terminal + Antigravity)

> Note: When you pull branch `arena/ec70482e-whatsapp-crm` onto your Mac, remember `.env.local` is gitignored for security — you will create `.env.local` once on your Mac (or copy the local sandbox `.env.local` if syncing files directly).

### Step 1.1 — Verify Node.js 22+
In macOS **Terminal** (or the integrated terminal inside **Antigravity**):

```bash
node -v
```

If Node is missing or below `22.12.0`:

```bash
brew install node@22
```

### Step 1.2 — Clone onto Your Mac & Install Dependencies

```bash
git clone -b arena/ec70482e-whatsapp-crm https://github.com/jamesshah662-dot/Whatsapp-CRM.git ~/Whatsapp-CRM
cd ~/Whatsapp-CRM
npm install

# Build the local MCP server too:
(cd mcp-server && npm install && npm run build)
```

Open `~/Whatsapp-CRM` in **Antigravity** (`File -> Open Folder...`).

### Step 1.3 — Create `.env.local` on Your Mac

Copy the template:

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

1. **Supabase keys** (from Supabase Dashboard → `jamescode-wacrm` → **Project Settings → API**):
   - `NEXT_PUBLIC_SUPABASE_URL=https://ingatbnqytxbenwrwvfd.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon public key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<your service_role secret key>`
2. **Generate 32-byte encryption & cron secrets** in Terminal:
   ```bash
   node -e "console.log('ENCRYPTION_KEY=' + require('crypto').randomBytes(32).toString('hex'))"
   openssl rand -hex 32   # paste into AUTOMATION_CRON_SECRET=
   ```
   > Never change `ENCRYPTION_KEY` after saving WhatsApp or AI credentials — rotating it prevents decrypting previously saved tokens until you re-save them.
3. **Keep safe local defaults** (already in `.env.local.example`):
   - `META_APP_SECRET=replace-with-your-meta-app-secret` (replace when you create your Meta app in Section 4)
   - `META_APP_ID=replace-with-your-meta-app-id`
   - `WHATSAPP_TEMPLATES_DRY_RUN=true`
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
   - `NEXT_PUBLIC_APP_LOCALE=en`
   - `AI_PROVIDER_ALLOWED_PRIVATE_HOSTS=127.0.0.1,localhost,host.docker.internal`

### Step 1.4 — Start JamesCode CRM

```bash
npm run dev
```

Open **<http://localhost:3000>** in your browser:
1. Click **Create account** (`/signup`) and register your owner account (auto-confirmed in Phase 1).
2. Confirm currency is **INR (`₹`)** under **Settings → Deals** and test creating pipelines, contacts, and cloning **Product & service menu + FAQ** under **Flows → New Flow**.

> **Personal-first access lock (optional):** Once you create your personal owner account, if you later expose a public URL before commercial launch, you can disable public signups temporarily in **Supabase → Authentication → Providers / User Signups → Disable Signups**, or switch `disable_signup: true` until you open SaaS registration.

---

## 2. Set Up Free Local AI with Ollama + Knowledge Base

### Step 2.1 — Install & Start Ollama on macOS

```bash
brew install ollama
ollama serve
```

In a second terminal tab, pull a fast, reliable tool/chat model (choose based on your Mac RAM):

- **8 GB–16 GB RAM:** `ollama pull llama3.2` or `ollama pull qwen2.5:7b`
- **16 GB+ Apple Silicon:** `ollama pull qwen2.5:14b`

Verify Ollama is listening locally:

```bash
curl http://127.0.0.1:11434/v1/models
```

### Step 2.2 — Connect Ollama inside JamesCode CRM

1. Go to **Settings → AI Assistant** in the CRM.
2. **Provider:** `OpenAI-compatible API` (pre-selected by default).
3. **Base URL:** `http://127.0.0.1:11434/v1`
4. **Model:** exact model name you pulled, e.g. `llama3.2` or `qwen2.5:7b`.
5. **API key:** `ollama` (any non-empty string works for local Ollama).
6. **Embeddings key:** Leave **blank** — JamesCode CRM automatically uses free Postgres full-text search on your Knowledge Base (`ai_knowledge_chunks`) without needing OpenAI embeddings!
7. Click **Test key**, then turn ON:
   - **Enable AI assistant** (unlocks "Draft with AI" in Inbox + Playground)
   - **Auto-reply to inbound messages** (runs only when no Flow handles the message and no human agent is assigned)
8. Add your business FAQs, pricing in `INR`, refund rules, and product specs under **Knowledge base** below the settings card, then click **Save**.

> **Important Note for Phase 2 (Vercel):** `127.0.0.1:11434` only exists on your Mac, not on Vercel's cloud servers. When deploying to Vercel later, either point `OpenAI-compatible API` at a hosted compatible endpoint (like Groq / OpenRouter / Together AI) or let each SaaS tenant enter their own OpenAI / Anthropic / Groq API key.

---

## 3. Connect the MCP Server to Antigravity / Claude / Cursor

The compiled MCP server lives at `mcp-server/dist/index.js`.

### Step 3.1 — Create a Scoped API Key in JamesCode CRM

1. Open **Settings → API keys → New API key** in `http://localhost:3000`.
2. Start **read-only** first (`contacts:read`, `conversations:read`, `messages:read`).
3. Copy the `wacrm_live_...` token (shown once).

### Step 3.2 — Add MCP Config to Antigravity / Claude Desktop / Cursor

Add this entry to your MCP config file (e.g. Antigravity MCP config, `~/Library/Application Support/Claude/claude_desktop_config.json`, or `~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "jamescode-crm": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/Whatsapp-CRM/mcp-server/dist/index.js"],
      "env": {
        "WACRM_BASE_URL": "http://localhost:3000",
        "WACRM_API_KEY": "wacrm_live_replace_with_your_key"
      }
    }
  }
}
```

> Replace `/ABSOLUTE/PATH/TO/Whatsapp-CRM` with your actual Mac path (run `pwd` inside the repo folder).
> Keep `WACRM_ENABLE_WRITES` unset while testing so the AI assistant stays strictly **read-only**. When you intentionally want your AI assistant to create contacts or send replies, add `"WACRM_ENABLE_WRITES": "true"`. Never enable `WACRM_ENABLE_BROADCASTS` unless you have reviewed every audience carefully.

---

## 4. Meta WhatsApp Cloud API Setup from Scratch (Dry-Run First)

### Phase A — Local Template & UI Testing (Zero Meta Risk)
Because `.env.local` sets `WHATSAPP_TEMPLATES_DRY_RUN=true`, you can build and submit templates under **Settings → Templates** immediately without hitting Meta's servers — great for rehearsing flows, broadcasts, and UI behavior first.

### Phase B — Create Your Meta App & Test Number
1. Open **[Meta for Developers](https://developers.facebook.com/)** → **My Apps → Create App**.
2. Choose **Other → Business**, connect a Meta Business Portfolio, and add the **WhatsApp** product.
3. Under **WhatsApp → API Setup**, note Meta's free **Test Phone Number**:
   - **Phone Number ID** (digits)
   - **WhatsApp Business Account ID (WABA ID)** (digits)
   - Temporary Access Token (or create a permanent **System User** token under **Meta Business Settings → Users → System Users** with `whatsapp_business_messaging` + `whatsapp_business_management`).
4. Under **App Settings → Basic**, copy:
   - **App ID** → paste into `META_APP_ID` in `.env.local`
   - **App Secret** → paste into `META_APP_SECRET` in `.env.local`, then restart `npm run dev`!
5. Create a temporary HTTPS tunnel to `localhost:3000` so Meta can deliver inbound webhooks to your Mac:
   ```bash
   brew install cloudflared
   cloudflared tunnel --url http://localhost:3000
   ```
   (Or `ngrok http 3000`).
6. In **JamesCode CRM → Settings → WhatsApp**:
   - Enter `Phone Number ID`, `WABA ID`, `Access Token`, and make up any secret string for **Verify Token** (e.g. `jamescode_verify_2026`).
   - Leave **Two-step verification PIN** blank for Meta's Test Number.
   - Leave **Mirror inbound media** **OFF** to keep Supabase storage flat.
   - Click **Save Configuration**.
7. In **Meta App Dashboard → WhatsApp → Configuration → Webhook**:
   - **Callback URL:** `https://<your-tunnel-domain>/api/whatsapp/webhook`
   - **Verify Token:** the exact same string you saved in step 6.
   - Click **Verify and save**, then click **Manage** and subscribe to **`messages`** (v21+ / latest).
8. Add your personal mobile number in Meta's **To** test recipient list and send yourself a message to test the live **Inbox**, **Product & service menu + FAQ** flow, and **Ollama AI** auto-reply!

---

## 5. STRICT Anti-Ban & Existing Phone Number Safeguards

Read carefully before connecting **any** live phone number:

### Rule 1 — How Existing WhatsApp Numbers Work with Cloud API
- **Standard behavior:** A phone number **cannot** simultaneously run on the regular WhatsApp mobile app (or standard WhatsApp Business mobile app) AND the standalone WhatsApp Cloud API in parallel unless you specifically onboard through Meta's official **WhatsApp Coexistence** flow inside an approved Embedded Signup partner flow.
- **Safest path (strongly recommended):**
  - **Best:** Use a dedicated **new business SIM** (₹199–₹300 prepaid/postpaid) that has **never** been flagged, OR keep testing on **Meta's Test Number** first.
  - **If you insist on migrating an existing WhatsApp Business mobile number:**
    1. **Back up** your phone chats first (moving to Cloud API wipes the phone app's local WhatsApp session).
    2. In the mobile WhatsApp app: **Settings → Account → Delete my account** (must be disconnected cleanly — simply uninstalling is NOT enough and causes registration errors).
    3. Wait ~5 minutes, then add the number inside **Meta Business Manager → WhatsApp Accounts → Phone Numbers**, verify OTP by SMS/voice, set a **6-digit Two-Step Verification PIN** in Meta Manager, and enter that PIN in **JamesCode CRM → Settings → WhatsApp** so `/register` succeeds cleanly.
    4. Never switch the same number back and forth repeatedly between mobile app and Cloud API — Meta rate-limits/flags numbers that bounce!

### Rule 2 — Prevent Meta Account / Number Bans (Strict Compliance)
1. **Never send cold promotional blasts** to people who haven't explicitly opted in to hear from your business on WhatsApp. Unsolicited spam reports trigger immediate Quality Rating drops (`Green → Yellow → Red`) and permanent bans.
2. **Respect the 24-hour Customer Service Window:** Free-form text, buttons, lists, and AI replies are ONLY allowed within **24 hours** of the customer's last inbound message. Outside 24 hours, **only Meta-approved Templates** may be sent.
3. **Warm up new numbers gradually:**
   - Days 1–3: 10–30 opt-in replies/messages per day
   - Week 1–2: up to 100–250 conversations/day
   - Only scale broadcasts after your Meta Display Name and Business Verification show **High** quality rating and Tier 1K+.
4. **Always offer clear opt-out** in templates (e.g., `"Reply STOP to opt out"`) and honor opt-outs immediately with a tag/suppression rule.
5. **Turn `WHATSAPP_TEMPLATES_DRY_RUN=false`** only after your WABA is connected and verified; never push spammy or misleading template categories (`UTILITY` disguised as `MARKETING` gets rejected/flagged).

---

## 6. External Cron Pinger Setup (Wait Steps & Flow Timeouts)

Once your app has a public URL (either a tunnel during extended tests or Vercel in Phase 2), you need an external pinger calling two endpoints every 5 minutes using header `x-cron-secret: <your AUTOMATION_CRON_SECRET>`:

- `GET https://<YOUR_APP_URL>/api/automations/cron`
- `GET https://<YOUR_APP_URL>/api/flows/cron`

### Option A — Built-in GitHub Actions Workflow (Already Configured)
`.github/workflows/automation-cron.yml` is already in the repository. Once you push to GitHub and deploy to Vercel:
1. Open your GitHub repo → **Settings → Secrets and variables → Actions**.
2. Add two Repository Secrets:
   - `APP_BASE_URL` = `https://your-vercel-app.vercel.app`
   - `AUTOMATION_CRON_SECRET` = exact value from your environment variables.

### Option B — Free External Pinger (e.g., cron-job.org)
If you want reliable exact 5-minute execution (GitHub Actions scheduled cron can drift a few minutes under load):
1. Create two free jobs on `https://cron-job.org` (every `5 minutes`).
2. Add custom request header `x-cron-secret` with your `AUTOMATION_CRON_SECRET`.

---

## 7. Phase 2 Checklist: GitHub Push, Vercel Deploy & Commercial SaaS Resale

When you finish testing locally and are ready to ship live:

1. **Push to GitHub:** Review `git status` (verify `.env.local` is NOT listed), commit, and push your branch or merge into `main`.
2. **Create Vercel Project & Add Env Vars:**
   - Import `jamesshah662-dot/Whatsapp-CRM` in Vercel (`Hobby` or `Pro` team).
   - Set all required env vars in Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ENCRYPTION_KEY`, `META_APP_SECRET`, `META_APP_ID`, `AUTOMATION_CRON_SECRET`, `NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app`, `NEXT_PUBLIC_APP_LOCALE=en`).
   - Set **`WHATSAPP_TEMPLATES_DRY_RUN=false`** in Vercel Production.
   - Replace local Ollama private host usage with cloud-compatible AI provider settings (OpenAI, Anthropic, or OpenAI-compatible HTTPS endpoints like Groq/OpenRouter).
3. **Update Supabase Auth URLs:**
   - In **Supabase → Authentication → URL Configuration**, change **Site URL** to `https://your-domain.vercel.app` and add `https://your-domain.vercel.app/**` (plus preview wildcards if needed) to **Redirect URLs**.
   - Configure custom SMTP in Supabase Auth before opening public SaaS signups so confirmation and password reset emails don't hit Supabase's default 2-emails/hour limit (see `docs/auth-emails.md`).
4. **Update Meta Webhook URL:**
   - Replace the temporary `cloudflared` / `ngrok` callback URL in Meta Developer Console with `https://your-domain.vercel.app/api/whatsapp/webhook`.
5. **Multi-Tenant Resale Readiness:**
   - Each customer signs up into an isolated account (`accounts` + strict Postgres RLS policies).
   - Multi-WABA support (`docs/multi-waba.md`) is already intact — each tenant connects their own WhatsApp number (`phone_number_id`), API keys, flows, pipelines, and AI credentials.
