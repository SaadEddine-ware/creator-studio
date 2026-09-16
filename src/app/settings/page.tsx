"use client";

import { useState, useEffect } from "react";
import {
  Key,
  Cloud,
  Server,
  User,
  Save,
  Check,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
  Play,
  Zap,
} from "lucide-react";
import {
  AIProvider,
  loadAIConfig,
  saveAIConfig,
  testConnection,
} from "@/lib/ai";

const PROVIDERS: { id: AIProvider; label: string; icon: typeof Cloud; color: string; desc: string }[] = [
  { id: "cloudflare", label: "Cloudflare Workers AI", icon: Cloud, color: "text-info", desc: "Free tier, no install needed" },
  { id: "openai", label: "OpenAI", icon: Zap, color: "text-success", desc: "Best quality, pay per use" },
  { id: "ollama", label: "Ollama (Local)", icon: Server, color: "text-burgundy", desc: "Free, runs on your machine" },
];

export default function SettingsPage() {
  const [provider, setProvider] = useState<AIProvider>("cloudflare");
  const [cfAccountId, setCfAccountId] = useState("");
  const [cfApiToken, setCfApiToken] = useState("");
  const [cfModel, setCfModel] = useState("@cf/meta/llama-3.1-8b-instruct");
  const [openaiKey, setOpenaiKey] = useState("");
  const [openaiModel, setOpenaiModel] = useState("gpt-4o-mini");
  const [ollamaHost, setOllamaHost] = useState("http://localhost:11434");
  const [ollamaModel, setOllamaModel] = useState("llama3.2");

  const [ytApiKey, setYtApiKey] = useState("");
  const [creatorName, setCreatorName] = useState("1BlackOnline");
  const [channelHandle, setChannelHandle] = useState("@Black.Online");

  const [saved, setSaved] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [showYtGuide, setShowYtGuide] = useState(false);
  const [showCfGuide, setShowCfGuide] = useState(false);

  useEffect(() => {
    const cfg = loadAIConfig();
    setProvider(cfg.provider);
    setCfAccountId(cfg.cloudflareAccountId);
    setCfApiToken(cfg.cloudflareApiToken);
    setCfModel(cfg.cloudflareModel);
    setOpenaiKey(cfg.openaiApiKey);
    setOpenaiModel(cfg.openaiModel);
    setOllamaHost(cfg.ollamaHost);
    setOllamaModel(cfg.ollamaModel);
    setYtApiKey(localStorage.getItem("yt_api_key") || "");
    setCreatorName(localStorage.getItem("creator_name") || "1BlackOnline");
    setChannelHandle(localStorage.getItem("channel_handle") || "@Black.Online");
  }, []);

  const handleSave = () => {
    saveAIConfig({
      provider,
      cloudflareAccountId: cfAccountId,
      cloudflareApiToken: cfApiToken,
      cloudflareModel: cfModel,
      openaiApiKey: openaiKey,
      openaiModel,
      ollamaHost,
      ollamaModel,
    });
    localStorage.setItem("yt_api_key", ytApiKey);
    localStorage.setItem("creator_name", creatorName);
    localStorage.setItem("channel_handle", channelHandle);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    // Save first so testConnection reads latest config
    saveAIConfig({
      provider,
      cloudflareAccountId: cfAccountId,
      cloudflareApiToken: cfApiToken,
      cloudflareModel: cfModel,
      openaiApiKey: openaiKey,
      openaiModel,
      ollamaHost,
      ollamaModel,
    });
    const result = await testConnection();
    setTestResult(result);
    setTesting(false);
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-burgundy/50 focus:outline-none";
  const labelClass = "mb-2 block text-xs font-medium text-text-secondary";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Configure your AI provider, YouTube API, and profile.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* AI Provider Selection */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-burgundy" />
            <h2 className="text-sm font-semibold text-text-primary">AI Provider</h2>
          </div>

          <div className="space-y-2">
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                onClick={() => setProvider(p.id)}
                className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all ${
                  provider === p.id
                    ? "border-burgundy/50 bg-burgundy/5"
                    : "border-border bg-background/50 hover:border-white/10"
                }`}
              >
                <p.icon className={`h-5 w-5 ${p.color}`} />
                <div>
                  <p className="text-sm font-medium text-text-primary">{p.label}</p>
                  <p className="text-xs text-text-secondary">{p.desc}</p>
                </div>
                {provider === p.id && (
                  <Check className="ml-auto h-4 w-4 text-burgundy" />
                )}
              </button>
            ))}
          </div>

          {/* Test Connection */}
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleTest}
              disabled={testing}
              className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm text-text-secondary transition-colors hover:text-text-primary disabled:opacity-50"
            >
              {testing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
              Test Connection
            </button>
            {testResult && (
              <span
                className={`text-xs ${testResult.ok ? "text-success" : "text-error"}`}
              >
                {testResult.message}
              </span>
            )}
          </div>
        </div>

        {/* Cloudflare Settings */}
        {provider === "cloudflare" && (
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center gap-2">
              <Cloud className="h-5 w-5 text-info" />
              <h2 className="text-sm font-semibold text-text-primary">
                Cloudflare Workers AI
              </h2>
            </div>

            <div className="mb-4">
              <label className={labelClass}>Account ID</label>
              <input
                type="text"
                value={cfAccountId}
                onChange={(e) => setCfAccountId(e.target.value)}
                placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <label className={labelClass}>API Token</label>
              <input
                type="password"
                value={cfApiToken}
                onChange={(e) => setCfApiToken(e.target.value)}
                placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <label className={labelClass}>Model</label>
              <select
                value={cfModel}
                onChange={(e) => setCfModel(e.target.value)}
                className={inputClass}
              >
                <option value="@cf/meta/llama-3.1-8b-instruct">Llama 3.1 8B (fast)</option>
                <option value="@cf/meta/llama-3.2-3b-instruct">Llama 3.2 3B (faster)</option>
                <option value="@cf/mistral/mistral-7b-instruct-v0.2">Mistral 7B</option>
                <option value="@cf/qwen/qwen1.5-14b-chat-awq">Qwen 1.5 14B (smarter)</option>
              </select>
            </div>

            {/* Setup Guide */}
            <button
              onClick={() => setShowCfGuide(!showCfGuide)}
              className="flex w-full items-center justify-between rounded-lg bg-background/50 px-4 py-3 text-left text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              <span className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                How to get Cloudflare credentials
              </span>
              {showCfGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showCfGuide && (
              <div className="mt-3 space-y-3 rounded-lg border border-border bg-background/50 p-4 text-sm text-text-secondary">
                <ol className="space-y-2 list-decimal list-inside">
                  <li>
                    Go to{" "}
                    <a href="https://dash.cloudflare.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-burgundy hover:underline">
                      Cloudflare Dashboard <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>Select or create a Cloudflare account (free tier works)</li>
                  <li>
                    Go to <span className="text-text-primary">Workers & Pages → Overview</span>
                  </li>
                  <li>
                    On the right sidebar, find <span className="text-text-primary">Account ID</span> — copy it
                  </li>
                  <li>
                    Go to <span className="text-text-primary">My Profile → API Tokens → Create Token</span>
                  </li>
                  <li>
                    Use the <span className="text-text-primary">Workers AI</span> template or create a custom token with Workers AI permissions
                  </li>
                  <li>Copy the Account ID and API Token, paste above</li>
                </ol>
                <div className="flex items-start gap-2 rounded-lg bg-success/10 p-3">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-success" />
                  <p className="text-xs text-success">
                    Free tier includes 10,000 neurons/day. Enough for heavy usage.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* OpenAI Settings */}
        {provider === "openai" && (
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center gap-2">
              <Zap className="h-5 w-5 text-success" />
              <h2 className="text-sm font-semibold text-text-primary">OpenAI</h2>
            </div>

            <div className="mb-4">
              <label className={labelClass}>API Key</label>
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <label className={labelClass}>Model</label>
              <select
                value={openaiModel}
                onChange={(e) => setOpenaiModel(e.target.value)}
                className={inputClass}
              >
                <option value="gpt-4o-mini">GPT-4o Mini (cheap, fast)</option>
                <option value="gpt-4o">GPT-4o (best quality)</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo (cheapest)</option>
              </select>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-info/10 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-info" />
              <p className="text-xs text-info">
                Get your API key from{" "}
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline">
                  platform.openai.com
                </a>
                . Charges apply per usage.
              </p>
            </div>
          </div>
        )}

        {/* Ollama Settings */}
        {provider === "ollama" && (
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center gap-2">
              <Server className="h-5 w-5 text-burgundy" />
              <h2 className="text-sm font-semibold text-text-primary">Ollama (Local)</h2>
            </div>

            <div className="mb-4">
              <label className={labelClass}>Host URL</label>
              <input
                type="text"
                value={ollamaHost}
                onChange={(e) => setOllamaHost(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <label className={labelClass}>Model</label>
              <input
                type="text"
                value={ollamaModel}
                onChange={(e) => setOllamaModel(e.target.value)}
                placeholder="llama3.2"
                className={inputClass}
              />
            </div>

            <div className="rounded-lg bg-background/50 p-3 text-xs text-text-secondary">
              <p className="mb-1 font-medium text-text-primary">Setup:</p>
              <code className="block text-burgundy">curl -fsSL https://ollama.com/install.sh | sh</code>
              <code className="mt-1 block text-burgundy">ollama pull {ollamaModel}</code>
            </div>
          </div>
        )}

        {/* YouTube API Key */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <Play className="h-5 w-5 text-error" />
            <h2 className="text-sm font-semibold text-text-primary">
              YouTube Data API Key
            </h2>
          </div>

          <div className="mb-4">
            <label className={labelClass}>API Key</label>
            <input
              type="password"
              value={ytApiKey}
              onChange={(e) => setYtApiKey(e.target.value)}
              placeholder="AIza..."
              className={inputClass}
            />
          </div>

          <button
            onClick={() => setShowYtGuide(!showYtGuide)}
            className="flex w-full items-center justify-between rounded-lg bg-background/50 px-4 py-3 text-left text-sm text-text-secondary transition-colors hover:text-text-primary"
          >
            <span className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              How to get a YouTube API Key
            </span>
            {showYtGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showYtGuide && (
            <div className="mt-3 space-y-3 rounded-lg border border-border bg-background/50 p-4 text-sm text-text-secondary">
              <ol className="space-y-2 list-decimal list-inside">
                <li>
                  Go to{" "}
                  <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-burgundy hover:underline">
                    Google Cloud Console <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>Create a new project (or select existing one)</li>
                <li>Go to <span className="text-text-primary">APIs & Services → Library</span></li>
                <li>Search for &quot;<span className="text-text-primary">YouTube Data API v3</span>&quot; and enable it</li>
                <li>Go to <span className="text-text-primary">APIs & Services → Credentials</span></li>
                <li>Click <span className="text-text-primary">Create Credentials → API Key</span></li>
                <li>Copy the generated API key and paste it above</li>
              </ol>
              <div className="flex items-start gap-2 rounded-lg bg-info/10 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-info" />
                <p className="text-xs text-info">
                  Free tier: 10,000 units/day. Enough for personal use.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Creator Profile */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-success" />
            <h2 className="text-sm font-semibold text-text-primary">Creator Profile</h2>
          </div>

          <div className="mb-4">
            <label className={labelClass}>Creator Name</label>
            <input
              type="text"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>YouTube Channel Handle</label>
            <input
              type="text"
              value={channelHandle}
              onChange={(e) => setChannelHandle(e.target.value)}
              placeholder="@channelname"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-lg bg-burgundy px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-burgundy-hover"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
}
