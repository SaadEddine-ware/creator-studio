"use client";

import { useState } from "react";
import {
  Lightbulb,
  PenTool,
  Heading1,
  Search,
  Wand2,
  Copy,
  Check,
  Loader2,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { generateText } from "@/lib/ai";

type Mode = "brainstorm" | "draft" | "titles" | "seo" | "darija";

const MODES: {
  id: Mode;
  label: string;
  icon: typeof Lightbulb;
  color: string;
  description: string;
  placeholder: string;
  system: string;
  promptTemplate: (input: string) => string;
}[] = [
  {
    id: "brainstorm",
    label: "Brainstorm",
    icon: Lightbulb,
    color: "text-burgundy",
    description: "Get content ideas for a topic",
    placeholder: "e.g., Moroccan street food, gaming tips, tech reviews...",
    system: `You are a YouTube content strategist for a Moroccan creator. Given a topic, generate 8 specific video ideas. For each idea provide:
1. A catchy title
2. Why it would perform well (audience demand, trending potential, uniqueness)
3. Target audience
Format as a numbered list. Be specific and practical, not generic.`,
    promptTemplate: (input) => `Topic/niche: ${input}\n\nGive me 8 specific video content ideas that would work for a Moroccan YouTube audience.`,
  },
  {
    id: "titles",
    label: "Title Lab",
    icon: Heading1,
    color: "text-info",
    description: "Generate & compare title variations",
    placeholder: "e.g., I made a video about cleaning my room in 24 hours",
    system: `You are a YouTube title optimization expert. Given a video concept, generate 10 different title variations across different styles:
- Curiosity-driven (3 titles)
- Emotional/shocking (3 titles)  
- SEO-optimized (2 titles)
- Clickbait (but honest) (2 titles)

For each title, rate its click potential from 1-5 stars and explain why. Be specific.`,
    promptTemplate: (input) => `Video concept: ${input}\n\nGenerate 10 title variations with ratings.`,
  },
  {
    id: "draft",
    label: "Draft Helper",
    icon: PenTool,
    color: "text-success",
    description: "Improve your draft script or description",
    placeholder: "Paste your draft script, description, or notes here...\n\nThe AI will suggest improvements, identify weak spots, and offer alternatives.",
    system: `You are a YouTube content editor. The creator will share a draft (script, description, or notes). Your job:
1. Identify the strongest parts (what to keep)
2. Point out weak or confusing sections
3. Suggest specific improvements with examples
4. Offer a stronger opening hook if needed
5. Check for engagement drops and suggest fixes
Be direct and specific. Show before/after examples.`,
    promptTemplate: (input) => `Here's my draft:\n\n---\n${input}\n---\n\nAnalyze and improve this content. Be specific about what works and what doesn't.`,
  },
  {
    id: "seo",
    label: "SEO Boost",
    icon: Search,
    color: "text-error",
    description: "Optimize title & description for search",
    placeholder: "Paste your video title and/or description here...",
    system: `You are a YouTube SEO expert. Analyze the given title/description and provide:
1. SEO score (1-10) with explanation
2. Missing keywords to add
3. Better title alternatives (2-3)
4. Optimized description (with timestamps template, keywords, hashtags)
5. Tags to use (15-20 mix of broad and specific)
Focus on practical, actionable improvements.`,
    promptTemplate: (input) => `Title/Description to optimize:\n\n${input}\n\nProvide SEO analysis and improvements.`,
  },
  {
    id: "darija",
    label: "Darija Polish",
    icon: Wand2,
    color: "text-burgundy",
    description: "Polish rough Darija notes into natural speech",
    placeholder: "Write your rough notes in Darija here...\n\ne.g., ldaba ghanhder 3la l9ami9 dyal ch7al fach kant smiya dyal hadchi...",
    system: `You are a Darija (Moroccan Arabic) language expert and YouTube script editor. The creator gives you rough Darija notes. You should:
1. Polish the text while keeping the Darija natural and authentic
2. Fix grammar and spelling
3. Improve flow and pacing for video delivery
4. Keep the creator's voice and personality
5. Suggest better word choices where needed
Output the polished version. Keep it in Darija, don't translate.`,
    promptTemplate: (input) => `Rough Darija notes:\n\n${input}\n\nPolish this for a YouTube video script. Keep it natural Darija.`,
  },
];

export default function ContentPage() {
  const [mode, setMode] = useState<Mode>("brainstorm");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<
    Array<{ mode: string; input: string; output: string; time: number }>
  >([]);

  const currentMode = MODES.find((m) => m.id === mode)!;

  const handleGenerate = async () => {
    if (!input.trim() || isGenerating) return;
    setIsGenerating(true);
    setOutput("");

    try {
      const fullText = await generateText(
        currentMode.promptTemplate(input),
        currentMode.system,
        (partial) => setOutput(partial)
      );

      setHistory((prev) => [
        { mode: currentMode.label, input: input.slice(0, 60), output: fullText, time: Date.now() },
        ...prev.slice(0, 19),
      ]);
    } catch (e) {
      setOutput(`Error: ${e instanceof Error ? e.message : "Failed"}. Check Settings.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text-primary">Content Workspace</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Brainstorm, write, and refine your content with AI assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Panel - Mode Selector + Input */}
        <div className="lg:col-span-4 space-y-4">
          {/* Mode Tabs */}
          <div className="rounded-xl border border-border bg-surface p-2">
            <div className="grid grid-cols-5 gap-1">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setMode(m.id);
                    setOutput("");
                  }}
                  className={`flex flex-col items-center gap-1 rounded-lg px-2 py-3 text-[10px] font-medium transition-all ${
                    mode === m.id
                      ? "bg-burgundy/10 text-burgundy"
                      : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                  }`}
                >
                  <m.icon className="h-4 w-4" />
                  <span className="leading-tight">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mode Description */}
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center gap-2 mb-2">
              <currentMode.icon className={`h-4 w-4 ${currentMode.color}`} />
              <h3 className="text-sm font-medium text-text-primary">{currentMode.label}</h3>
            </div>
            <p className="text-xs text-text-secondary">{currentMode.description}</p>
          </div>

          {/* Input Area */}
          <div className="rounded-xl border border-border bg-surface p-4">
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-secondary">
              Your Input
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={currentMode.placeholder}
              rows={6}
              className="w-full resize-none rounded-lg border border-border bg-background px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-burgundy/50 focus:outline-none"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!input.trim() || isGenerating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy px-6 py-3 text-sm font-semibold text-background transition-all hover:bg-burgundy-hover disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Working...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Get AI Help
              </>
            )}
          </button>

          {/* Quick Actions */}
          {output && (
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="mb-2 text-xs font-medium text-text-secondary">Quick Actions</p>
              <div className="space-y-2">
                <button
                  onClick={handleCopy}
                  className="flex w-full items-center gap-2 rounded-lg bg-background/50 px-3 py-2 text-xs text-text-secondary transition-colors hover:text-text-primary"
                >
                  {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied!" : "Copy to clipboard"}
                </button>
                <button
                  onClick={() => {
                    setInput(output);
                    setOutput("");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg bg-background/50 px-3 py-2 text-xs text-text-secondary transition-colors hover:text-text-primary"
                >
                  <ArrowRight className="h-3 w-3" />
                  Use output as new input
                </button>
                <button
                  onClick={() => {
                    setOutput("");
                    setInput("");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg bg-background/50 px-3 py-2 text-xs text-text-secondary transition-colors hover:text-text-primary"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="mb-2 text-xs font-medium text-text-secondary">Recent</p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {history.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setOutput(item.output);
                      setInput(item.input);
                    }}
                    className="w-full rounded-lg border border-border bg-background/50 p-2.5 text-left transition-colors hover:border-burgundy/20"
                  >
                    <p className="text-[10px] font-medium text-burgundy">{item.mode}</p>
                    <p className="text-[10px] text-text-secondary line-clamp-1">{item.input}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Output */}
        <div className="lg:col-span-8">
          <div className="rounded-xl border border-border bg-surface p-6 h-full min-h-[600px]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium text-text-secondary">AI Output</h3>
              {output && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
                >
                  {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              )}
            </div>

            {output ? (
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
                {output}
                {isGenerating && (
                  <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-burgundy" />
                )}
              </div>
            ) : (
              <div className="flex h-[500px] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
                  <currentMode.icon className={`h-7 w-7 ${currentMode.color} opacity-30`} />
                </div>
                <p className="text-sm text-text-secondary">
                  {isGenerating
                    ? "Working on it..."
                    : "Write your input and click Get AI Help"}
                </p>
                <p className="mt-1 text-xs text-text-secondary/60">
                  {currentMode.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
