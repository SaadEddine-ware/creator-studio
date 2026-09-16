"use client";

import { useState } from "react";
import { generateText } from "@/lib/ai";
import {
  MessageSquare,
  ThumbsUp,
  RefreshCw,
  Sparkles,
  Copy,
  Check,
  Filter,
  Loader2,
} from "lucide-react";
import { YouTubeComment, SentimentStats } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

type Sentiment = "positive" | "neutral" | "negative";

const SENTIMENT_COLORS: Record<Sentiment, string> = {
  positive: "text-success",
  neutral: "text-text-secondary",
  negative: "text-error",
};

const SENTIMENT_BG: Record<Sentiment, string> = {
  positive: "bg-success/10",
  neutral: "bg-white/5",
  negative: "bg-error/10",
};

export default function CommentsPage() {
  const [comments, setComments] = useState<YouTubeComment[]>([]);
  const [stats, setStats] = useState<SentimentStats>({
    positive: 0,
    neutral: 0,
    negative: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [filter, setFilter] = useState<"all" | Sentiment>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [mode, setMode] = useState<"api" | "manual">("manual");

  const analyzeSentiment = async (commentTexts: string[]) => {
    const prompt = `Analyze the sentiment of each comment below. For each comment, respond with ONLY a JSON object in this exact format: {"sentiment": "positive"|"neutral"|"negative"}

Comments:
${commentTexts.map((c, i) => `${i + 1}. "${c}"`).join("\n")}

Respond with a JSON array of objects, one per comment, in order. Example: [{"sentiment":"positive"},{"sentiment":"negative"}]`;

    try {
      const text = await generateText(
        prompt,
        "You are a sentiment analysis expert. Classify comments as positive, neutral, or negative. Respond ONLY with valid JSON."
      );

      const match = text.match(/\[[\s\S]*?\]/);
      if (match) {
        const results = JSON.parse(match[0]);
        return results.map(
          (r: { sentiment: string }) => r.sentiment as Sentiment
        );
      }
    } catch {
      // Fallback: simple keyword analysis
      return commentTexts.map((text) => {
        const lower = text.toLowerCase();
        if (
          lower.includes("love") ||
          lower.includes("great") ||
          lower.includes("amazing") ||
          lower.includes("best") ||
          lower.includes("fire") ||
          lower.includes("perfect") ||
          lower.includes("hamdullah")
        ) {
          return "positive" as Sentiment;
        }
        if (
          lower.includes("bad") ||
          lower.includes("hate") ||
          lower.includes("worst") ||
          lower.includes("terrible") ||
          lower.includes("boring") ||
          lower.includes("garbage")
        ) {
          return "negative" as Sentiment;
        }
        return "neutral" as Sentiment;
      });
    }
    return commentTexts.map(() => "neutral" as Sentiment);
  };

  const generateReply = async (commentText: string) => {
    try {
      return await generateText(
        `Write a reply to this comment: "${commentText}"`,
        `You are a social media manager for a Moroccan YouTuber. Write a friendly, engaging reply to this YouTube comment. Keep it under 100 words. Be authentic and warm.`
      );
    } catch {
      return "Thanks for your comment! Appreciate the support.";
    }
  };

  const handleAnalyzeManual = async () => {
    if (!manualInput.trim()) return;
    setAnalyzing(true);

    const lines = manualInput
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const sentiments = await analyzeSentiment(lines);

    const newComments: YouTubeComment[] = lines.map((text, i) => ({
      id: `manual-${i}`,
      authorDisplayName: "Viewer",
      authorProfileImageUrl: "",
      textDisplay: text,
      likeCount: 0,
      publishedAt: new Date().toISOString(),
      videoId: "manual",
      sentiment: sentiments[i] || "neutral",
    }));

    setComments(newComments);
    updateStats(newComments);
    setAnalyzing(false);
  };

  const updateStats = (commentList: YouTubeComment[]) => {
    const s: SentimentStats = { positive: 0, neutral: 0, negative: 0, total: commentList.length };
    commentList.forEach((c) => {
      if (c.sentiment === "positive") s.positive++;
      else if (c.sentiment === "negative") s.negative++;
      else s.neutral++;
    });
    setStats(s);
  };

  const handleGenerateReply = async (commentId: string, text: string) => {
    const reply = await generateReply(text);
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, aiReply: reply } : c))
    );
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered =
    filter === "all"
      ? comments
      : comments.filter((c) => c.sentiment === filter);

  const sentimentPercent = (count: number) =>
    stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text-primary">
          Comment Manager
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Analyze sentiment and get AI-powered reply suggestions.
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setMode("manual")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            mode === "manual"
              ? "bg-burgundy/10 text-burgundy"
              : "bg-white/5 text-text-secondary hover:text-text-primary"
          }`}
        >
          Paste Comments
        </button>
        <button
          onClick={() => setMode("api")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            mode === "api"
              ? "bg-burgundy/10 text-burgundy"
              : "bg-white/5 text-text-secondary hover:text-text-primary"
          }`}
        >
          From YouTube API
        </button>
      </div>

      {/* Sentiment Stats */}
      {comments.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-text-secondary">Total Comments</p>
            <p className="mt-1 text-2xl font-bold text-text-primary">
              {stats.total}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-success">Positive</p>
            <div className="mt-1 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-success">
                {sentimentPercent(stats.positive)}%
              </p>
              <p className="text-xs text-text-secondary">{stats.positive}</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-text-secondary">Neutral</p>
            <div className="mt-1 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-text-secondary">
                {sentimentPercent(stats.neutral)}%
              </p>
              <p className="text-xs text-text-secondary">{stats.neutral}</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-error">Negative</p>
            <div className="mt-1 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-error">
                {sentimentPercent(stats.negative)}%
              </p>
              <p className="text-xs text-text-secondary">{stats.negative}</p>
            </div>
          </div>
        </div>
      )}

      {/* Manual Input */}
      {mode === "manual" && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <label className="mb-3 block text-xs font-medium uppercase tracking-wider text-text-secondary">
            Paste comments (one per line)
          </label>
          <textarea
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder={"Great video!\nI didn't like this\nWhen is the next one?\nBest channel ever"}
            rows={6}
            className="w-full resize-none rounded-lg border border-border bg-background px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-burgundy/50 focus:outline-none"
          />
          <button
            onClick={handleAnalyzeManual}
            disabled={!manualInput.trim() || analyzing}
            className="mt-3 flex items-center gap-2 rounded-lg bg-burgundy px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-burgundy-hover disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze Sentiment
              </>
            )}
          </button>
        </div>
      )}

      {mode === "api" && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 py-12">
          <MessageSquare className="mb-4 h-10 w-10 text-text-secondary/30" />
          <p className="text-sm text-text-secondary">
            YouTube API comment fetching coming soon.
          </p>
          <p className="mt-1 text-xs text-text-secondary/60">
            Use &quot;Paste Comments&quot; mode for now.
          </p>
        </div>
      )}

      {/* Filter Bar */}
      {comments.length > 0 && (
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-text-secondary" />
          {(["all", "positive", "neutral", "negative"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all capitalize ${
                filter === f
                  ? "bg-burgundy/10 text-burgundy"
                  : "bg-white/5 text-text-secondary hover:text-text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {filtered.map((comment) => (
          <div
            key={comment.id}
            className={`rounded-xl border border-border bg-surface p-4 transition-all ${
              comment.sentiment === "positive"
                ? "border-l-2 border-l-success"
                : comment.sentiment === "negative"
                  ? "border-l-2 border-l-error"
                  : ""
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/5 text-xs font-medium text-text-secondary">
                {comment.authorDisplayName[0]?.toUpperCase() || "?"}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-text-primary">
                    {comment.authorDisplayName}
                  </span>
                  {comment.sentiment && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${SENTIMENT_BG[comment.sentiment]} ${SENTIMENT_COLORS[comment.sentiment]}`}
                    >
                      {comment.sentiment}
                    </span>
                  )}
                  <span className="text-xs text-text-secondary">
                    {timeAgo(comment.publishedAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-text-primary/80">
                  {comment.textDisplay}
                </p>
                {comment.videoTitle && (
                  <p className="mt-1 text-xs text-text-secondary/60">
                    on: {comment.videoTitle}
                  </p>
                )}

                {/* AI Reply */}
                {comment.aiReply && (
                  <div className="mt-3 rounded-lg border border-burgundy/20 bg-burgundy/5 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-burgundy">
                        AI Suggested Reply
                      </p>
                      <button
                        onClick={() =>
                          handleCopy(comment.aiReply!, `reply-${comment.id}`)
                        }
                        className="flex items-center gap-1 text-[10px] text-text-secondary hover:text-text-primary"
                      >
                        {copiedId === `reply-${comment.id}` ? (
                          <Check className="h-3 w-3 text-success" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Copy
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-text-primary/80">
                      {comment.aiReply}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-2 flex items-center gap-3">
                  <button
                    onClick={() =>
                      handleGenerateReply(comment.id, comment.textDisplay)
                    }
                    className="flex items-center gap-1 text-xs text-text-secondary transition-colors hover:text-burgundy"
                  >
                    <Sparkles className="h-3 w-3" />
                    Suggest Reply
                  </button>
                  <span className="flex items-center gap-1 text-xs text-text-secondary">
                    <ThumbsUp className="h-3 w-3" />
                    {comment.likeCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
