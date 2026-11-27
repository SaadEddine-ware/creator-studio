<p align="center">
  <img src="./assets/creator-studio-banner.svg" alt="Creator Studio: local Next.js dashboard for YouTube analytics, content generation and comment replies" width="100%">
</p>

<p align="center">
  <strong>A local browser workspace for channel stats, title and script drafts, SEO metadata, Darija polish and comment replies.</strong>
</p>

<p align="center">
  <a href="https://nodejs.org/"><img alt="Node.js 18+" src="https://img.shields.io/badge/node-18%2B-00ffcc?style=for-the-badge&labelColor=0d1117"></a>
  <a href="https://nextjs.org/"><img alt="Next.js 16.3.5" src="https://img.shields.io/badge/Next.js-16.3.5-f5c451?style=for-the-badge&labelColor=0d1117"></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/language-TypeScript-3178c6?style=for-the-badge&labelColor=0d1117"></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/CSS-Tailwind%204-38bdf8?style=for-the-badge&labelColor=0d1117"></a>
  <a href="#ai-providers"><img alt="AI providers" src="https://img.shields.io/badge/AI-Cloudflare%20%7C%20OpenAI%20%7C%20Ollama-ff2e88?style=for-the-badge&labelColor=0d1117"></a>
</p>

<p align="center">
  <a href="#what-it-does">What it does</a> •
  <a href="#getting-started">Getting started</a> •
  <a href="#usage">Usage</a> •
  <a href="#ai-providers">AI providers</a> •
  <a href="#configuration">Configuration</a> •
  <a href="#behavior-and-data-notes">Behavior</a> •
  <a href="#troubleshooting">Troubleshooting</a> •
  <a href="#development">Development</a> •
  <a href="#license">License</a>
</p>

---

**Creator Studio** is a Next.js application for YouTube creators. It reads channel and video data from the YouTube Data API v3 and routes generation tasks to Cloudflare Workers AI, OpenAI or a local Ollama model. The app runs on `http://localhost:3000`; keys are stored in the browser, not in a server-side account system.

<p align="center">
  <img src="./assets/creator-studio-demo.svg" alt="Demo: local launch, dashboard refresh, title generation, comment sentiment and Ollama provider" width="900">
</p>

<details>
<summary><strong>Text transcript</strong></summary>

```text
$ ./start.sh
[OK] Node.js detected - ready on http://localhost:3000
Dashboard: subscribers, views, videos - manual Refresh
Content: Title Lab generated 10 variants with ratings
Comments: 8 positive, 3 neutral, 1 negative - reply drafted
Provider: Ollama llama3.2 - no cloud key required
```

</details>

## What it does

- **Dashboard** — channel subscribers, views and video count, loaded on demand with the Refresh action.
- **Content studio** — five generation modes: brainstorm, titles, draft improvement, SEO metadata and Darija polish. Title mode asks for a mix of curiosity-driven, emotional, SEO-optimised and honest clickbait variants with ratings.
- **Analytics** — Recharts views and performance charts plus generated insights from the current channel snapshot.
- **Comment manager** — analyse pasted comments or API comments for positive / neutral / negative sentiment and draft AI replies.
- **Settings** — one page for AI provider choice, provider credentials, YouTube API key, creator name and channel handle.
- **Dark UI** — Tailwind CSS with a dark theme and burgundy / gold accents.

## Getting started

Requires Node.js 18 or newer. Cloudflare Workers AI is the default provider, so Ollama is optional; OpenAI is also available.

### Launch

```bash
git clone https://github.com/SaadEddine-ware/creator-studio.git
cd creator-studio
```

Windows: double-click `start.bat`.

macOS / Linux:

```bash
chmod +x start.sh
./start.sh
```

The launcher checks Node.js, warns if Ollama is not responding at `http://localhost:11434/api/tags`, installs `node_modules` if missing, then runs `npm run dev`.

Open `http://localhost:3000` and add your YouTube Data API key in Settings.

### Optional local AI setup

```bash
./setup.sh
```

`setup.sh` installs Ollama and pulls `llama3.2`. You can also install Ollama yourself and run `ollama pull llama3.2`; then select Ollama in Settings.

Manual start without the helper scripts:

```bash
npm install
npm run dev
```

## Usage

| Page | What to do |
| --- | --- |
| Dashboard | Enter a YouTube API key, then press Refresh to load channel totals |
| Content | Pick brainstorm, titles, draft, SEO or Darija, paste your source text and generate |
| Analytics | Refresh channel data, review charts, then request AI insights |
| Comments | Paste comments in manual mode or load from the API, analyse sentiment and generate replies |
| Settings | Configure provider, credentials, YouTube key, creator name and channel handle |

## AI providers

| Provider | Config | Default model | Notes |
| --- | --- | --- | --- |
| Cloudflare Workers AI | Account ID + API token | `@cf/meta/llama-3.1-8b-instruct` | Default; requests go through the local `/api/ai` route |
| OpenAI | API key | `gpt-4o-mini` | Sent from the browser to `api.openai.com` |
| Ollama | Host + model | `http://localhost:11434`, `llama3.2` | Runs locally; no cloud key required |

Settings also exposes Cloudflare model options `llama-3.2-3b`, `mistral-7b` and `qwen1.5-14b`, plus a Test Connection action.

## Configuration

All app settings are saved in browser `localStorage`:

| Key | Purpose |
| --- | --- |
| `yt_api_key` | YouTube Data API v3 key |
| `creator_name`, `channel_handle` | Creator identity used by the UI and prompts |
| `ai_provider` | `cloudflare`, `openai` or `ollama` |
| `cf_account_id`, `cf_api_token`, `cf_model` | Cloudflare Workers AI credentials and model |
| `openai_key`, `openai_model` | OpenAI credentials and model |
| `ollama_host`, `ollama_model` | Local Ollama endpoint and model |

Startup defaults can also be supplied with `NEXT_PUBLIC_YT_API_KEY`, `NEXT_PUBLIC_CF_ACCOUNT_ID`, `NEXT_PUBLIC_CF_API_TOKEN` and `NEXT_PUBLIC_CF_MODEL`. Because these are `NEXT_PUBLIC_` variables they ship to the browser; use them only for local development. Prefer entering secrets in Settings and do not commit `.env` files.

## Behavior and data notes

- Channel data is fetched only when you press Refresh; there is no background polling.
- The app has no server-side user accounts or database. Keys and profile values stay in the browser that entered them.
- The default provider is Cloudflare Workers AI. Ollama is optional and the launcher continues when it is not running.
- Comment manager manual mode accepts pasted lines and sends them to the configured provider for sentiment analysis.
- `NEXT_PUBLIC_` environment variables are public by design; do not deploy this app with production secrets in them.

## Troubleshooting

<details>
<summary><strong>"Node.js is not installed"</strong></summary>

Install Node.js 18 or newer from `https://nodejs.org`, then rerun `start.bat` or `./start.sh`.

</details>

<details>
<summary><strong>Dashboard shows an empty or connect-channel state</strong></summary>

Add a YouTube Data API v3 key in Settings and press Refresh. Ensure the key has access to the YouTube Data API and that your channel handle matches.

</details>

<details>
<summary><strong>Generation fails with "Cloudflare account ID and API token are required"</strong></summary>

Add both values in Settings, or switch the provider to OpenAI or Ollama. Use Test Connection to confirm the provider is reachable.

</details>

<details>
<summary><strong>Ollama warning on startup</strong></summary>

Install Ollama, run `ollama pull llama3.2`, then select Ollama in Settings. The warning is non-fatal; Cloudflare and OpenAI still work.

</details>

<details>
<summary><strong>Keys disappear after clearing browser data</strong></summary>

Settings are stored in `localStorage`. Clear browser data removes them; re-enter the values in Settings.

</details>

## Development

```bash
npm run dev       # Next.js dev server on localhost:3000
npm run lint      # ESLint
npm run build     # Production build
npm run start     # Serve the production build
```

Stack: Next.js 16.3.5, React 19.2.8, TypeScript 5, Tailwind CSS 4, Recharts 3, lucide-react, YouTube Data API v3.

## CI

No GitHub Actions workflow is present in this repository. Use `npm run lint` and `npm run build` locally.

## License

No `LICENSE` file is included in this repository. All rights remain with the repository owner unless a license is added; contact [SaadEddine-ware](https://github.com/SaadEddine-ware) for permission questions.
