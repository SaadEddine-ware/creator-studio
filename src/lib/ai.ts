export type AIProvider = "cloudflare" | "openai" | "ollama";

export interface AIConfig {
  provider: AIProvider;
  cloudflareAccountId: string;
  cloudflareApiToken: string;
  cloudflareModel: string;
  openaiApiKey: string;
  openaiModel: string;
  ollamaHost: string;
  ollamaModel: string;
}

export const DEFAULT_CONFIG: AIConfig = {
  provider: "cloudflare",
  cloudflareAccountId: "",
  cloudflareApiToken: "",
  cloudflareModel: "@cf/meta/llama-3.1-8b-instruct",
  openaiApiKey: "",
  openaiModel: "gpt-4o-mini",
  ollamaHost: "http://localhost:11434",
  ollamaModel: "llama3.2",
};

export function loadAIConfig(): AIConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  return {
    provider: (localStorage.getItem("ai_provider") as AIProvider) || "cloudflare",
    cloudflareAccountId: localStorage.getItem("cf_account_id") || process.env.NEXT_PUBLIC_CF_ACCOUNT_ID || "",
    cloudflareApiToken: localStorage.getItem("cf_api_token") || process.env.NEXT_PUBLIC_CF_API_TOKEN || "",
    cloudflareModel: localStorage.getItem("cf_model") || process.env.NEXT_PUBLIC_CF_MODEL || DEFAULT_CONFIG.cloudflareModel,
    openaiApiKey: localStorage.getItem("openai_key") || "",
    openaiModel: localStorage.getItem("openai_model") || DEFAULT_CONFIG.openaiModel,
    ollamaHost: localStorage.getItem("ollama_host") || DEFAULT_CONFIG.ollamaHost,
    ollamaModel: localStorage.getItem("ollama_model") || DEFAULT_CONFIG.ollamaModel,
  };
}

export function saveAIConfig(config: AIConfig) {
  localStorage.setItem("ai_provider", config.provider);
  localStorage.setItem("cf_account_id", config.cloudflareAccountId);
  localStorage.setItem("cf_api_token", config.cloudflareApiToken);
  localStorage.setItem("cf_model", config.cloudflareModel);
  localStorage.setItem("openai_key", config.openaiApiKey);
  localStorage.setItem("openai_model", config.openaiModel);
  localStorage.setItem("ollama_host", config.ollamaHost);
  localStorage.setItem("ollama_model", config.ollamaModel);
}

// --- Provider implementations ---

async function generateCloudflare(
  prompt: string,
  system: string,
  config: AIConfig,
  onChunk?: (text: string) => void
): Promise<string> {
  const { cloudflareAccountId, cloudflareApiToken, cloudflareModel } = config;

  if (!cloudflareAccountId || !cloudflareApiToken) {
    throw new Error("Cloudflare account ID and API token are required.");
  }

  const messages = [
    { role: "system", content: system },
    { role: "user", content: prompt },
  ];

  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      accountId: cloudflareAccountId,
      apiToken: cloudflareApiToken,
      model: cloudflareModel,
      messages,
      stream: !!onChunk,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Cloudflare AI request failed");
  }

  if (onChunk && res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter(Boolean);

      for (const line of lines) {
        try {
          const cleaned = line.replace(/^data: /, "").trim();
          if (!cleaned || cleaned === "[DONE]") continue;
          const json = JSON.parse(cleaned);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            onChunk(fullText);
          }
        } catch {
          // skip non-JSON lines
        }
      }
    }
    return fullText;
  }

  const data = await res.json();
  return data.result?.response || data.result?.choices?.[0]?.message?.content || "";
}

async function generateOpenAI(
  prompt: string,
  system: string,
  config: AIConfig,
  onChunk?: (text: string) => void
): Promise<string> {
  const { openaiApiKey, openaiModel } = config;

  if (!openaiApiKey) {
    throw new Error("OpenAI API key is required.");
  }

  const messages = [
    { role: "system", content: system },
    { role: "user", content: prompt },
  ];

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: openaiModel,
      messages,
      stream: !!onChunk,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error: ${err}`);
  }

  if (onChunk && res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter(Boolean);

      for (const line of lines) {
        const trimmed = line.replace(/^data: /, "");
        if (trimmed === "[DONE]") continue;
        try {
          const json = JSON.parse(trimmed);
          const content = json.choices?.[0]?.delta?.content;
          if (content) {
            fullText += content;
            onChunk(fullText);
          }
        } catch {
          // skip
        }
      }
    }
    return fullText;
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

async function generateOllama(
  prompt: string,
  system: string,
  config: AIConfig,
  onChunk?: (text: string) => void
): Promise<string> {
  const { ollamaHost, ollamaModel } = config;

  const res = await fetch(`${ollamaHost}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: ollamaModel,
      prompt,
      system,
      stream: !!onChunk,
    }),
  });

  if (!res.ok) throw new Error("Ollama generation failed");

  if (onChunk && res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter(Boolean);

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            fullText += json.response;
            onChunk(fullText);
          }
        } catch {
          // skip
        }
      }
    }
    return fullText;
  }

  const data = await res.json();
  return data.response || "";
}

// --- Unified interface ---

export async function generateText(
  prompt: string,
  system: string,
  onChunk?: (text: string) => void
): Promise<string> {
  const config = loadAIConfig();

  switch (config.provider) {
    case "cloudflare":
      return generateCloudflare(prompt, system, config, onChunk);
    case "openai":
      return generateOpenAI(prompt, system, config, onChunk);
    case "ollama":
      return generateOllama(prompt, system, config, onChunk);
    default:
      throw new Error(`Unknown provider: ${config.provider}`);
  }
}

export async function testConnection(): Promise<{ ok: boolean; message: string }> {
  const config = loadAIConfig();

  try {
    switch (config.provider) {
      case "cloudflare": {
        if (!config.cloudflareAccountId || !config.cloudflareApiToken) {
          return { ok: false, message: "Account ID and API token are required." };
        }
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: config.cloudflareAccountId,
            apiToken: config.cloudflareApiToken,
            model: "@cf/meta/llama-3.2-3b-instruct",
            messages: [{ role: "user", content: "Say hi" }],
          }),
        });
        if (res.ok) return { ok: true, message: "Connected to Cloudflare Workers AI" };
        const err = await res.json().catch(() => ({ error: res.statusText }));
        return { ok: false, message: `Error: ${(err.error || "").slice(0, 100)}` };
      }
      case "openai": {
        if (!config.openaiApiKey) {
          return { ok: false, message: "API key is required." };
        }
        const res = await fetch("https://api.openai.com/v1/models", {
          headers: { Authorization: `Bearer ${config.openaiApiKey}` },
        });
        if (res.ok) return { ok: true, message: "Connected to OpenAI" };
        return { ok: false, message: "Invalid API key" };
      }
      case "ollama": {
        const res = await fetch(`${config.ollamaHost}/api/tags`, {
          signal: AbortSignal.timeout(3000),
        });
        if (res.ok) return { ok: true, message: "Connected to Ollama" };
        return { ok: false, message: "Ollama is not responding" };
      }
      default:
        return { ok: false, message: "Unknown provider" };
    }
  } catch (e) {
    return { ok: false, message: `Connection failed: ${e}` };
  }
}
