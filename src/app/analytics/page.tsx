"use client";

import { useEffect, useState, useCallback } from "react";
import { generateText } from "@/lib/ai";
import {
  Eye,
  ThumbsUp,
  MessageCircle,
  TrendingUp,
  RefreshCw,
  Sparkles,
  BarChart3,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import StatCard from "@/components/StatCard";
import { YouTubeVideo } from "@/lib/types";
import { formatNumber, truncate } from "@/lib/utils";
import { getRecentVideos, getChannelStatsByUsername } from "@/lib/youtube";

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-surface p-3 shadow-xl">
        <p className="text-xs text-text-secondary">{label}</p>
        <p className="text-sm font-semibold text-burgundy">
          {formatNumber(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [stats, setStats] = useState<{
    subscriberCount: string;
    viewCount: string;
    videoCount: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState("");
  const [loadingInsight, setLoadingInsight] = useState(false);

  const loadData = useCallback(async () => {
    const apiKey = localStorage.getItem("yt_api_key") || "";
    if (!apiKey) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const channelStats = await getChannelStatsByUsername(apiKey, "@Black.Online");
    if (channelStats) {
      setStats(channelStats);
    }
    // For videos, we need channel ID - use a placeholder approach
    // In production, we'd resolve handle to channel ID
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const generateInsight = async () => {
    if (videos.length === 0) return;
    setLoadingInsight(true);

    const videoData = videos
      .slice(0, 5)
      .map(
        (v) =>
          `"${v.title}" - Views: ${v.viewCount}, Likes: ${v.likeCount}, Comments: ${v.commentCount}`
      )
      .join("\n");

    try {
      await generateText(
        `Analyze this YouTube channel data and give insights:\n\nChannel Stats:\n- Subscribers: ${stats?.subscriberCount || "N/A"}\n- Total Views: ${stats?.viewCount || "N/A"}\n- Total Videos: ${stats?.videoCount || "N/A"}\n\nRecent Videos:\n${videoData}`,
        `You are a YouTube analytics expert. Analyze the channel data and provide 3-5 actionable insights in plain language. Be specific and practical. Focus on what's working and what to improve.`,
        (partial) => setAiInsight(partial)
      );
    } catch {
      setAiInsight("Could not generate insights. Check your AI provider settings.");
    } finally {
      setLoadingInsight(false);
    }
  };

  const chartData = videos.slice(0, 8).map((v) => ({
    name: truncate(v.title, 20),
    views: parseInt(v.viewCount) || 0,
    likes: parseInt(v.likeCount) || 0,
  }));

  const apiKey =
    typeof window !== "undefined" ? localStorage.getItem("yt_api_key") : "";

  if (!apiKey) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-semibold text-text-primary">Analytics</h1>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 py-20">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-burgundy/10">
            <BarChart3 className="h-7 w-7 text-burgundy" />
          </div>
          <h2 className="mb-2 text-lg font-semibold text-text-primary">
            YouTube API Key Required
          </h2>
          <p className="mb-6 max-w-sm text-center text-sm text-text-secondary">
            Add your YouTube Data API key in Settings to view real analytics.
          </p>
          <a
            href="/settings"
            className="rounded-lg bg-burgundy px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-burgundy-hover"
          >
            Go to Settings
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text-primary">Analytics</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Track your channel performance and get AI-powered insights.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-burgundy/10 px-4 py-2.5 text-sm font-medium text-burgundy transition-colors hover:bg-burgundy/20 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Subscribers"
          value={stats?.subscriberCount || "0"}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Total Views"
          value={stats?.viewCount || "0"}
          icon={<Eye className="h-4 w-4" />}
        />
        <StatCard
          label="Videos"
          value={stats?.videoCount || "0"}
          icon={<MessageCircle className="h-4 w-4" />}
        />
      </div>

      {/* Views Chart */}
      {chartData.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="mb-4 text-sm font-medium text-text-secondary">
            Video Performance
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#888", fontSize: 11 }}
                  axisLine={{ stroke: "#1f1f1f" }}
                />
                <YAxis
                  tick={{ fill: "#888", fontSize: 11 }}
                  axisLine={{ stroke: "#1f1f1f" }}
                  tickFormatter={(v) => formatNumber(v)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="views" fill="#c8a97e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-burgundy" />
            <h3 className="text-sm font-medium text-text-secondary">
              AI Insights
            </h3>
          </div>
          <button
            onClick={generateInsight}
            disabled={loadingInsight || videos.length === 0}
            className="flex items-center gap-2 rounded-lg bg-burgundy/10 px-3 py-1.5 text-xs font-medium text-burgundy transition-colors hover:bg-burgundy/20 disabled:opacity-50"
          >
            {loadingInsight ? (
              <>
                <RefreshCw className="h-3 w-3 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Generate Insights"
            )}
          </button>
        </div>
        {aiInsight ? (
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
            {aiInsight}
          </div>
        ) : (
          <p className="text-sm text-text-secondary/60">
            Click &quot;Generate Insights&quot; to get AI-powered recommendations based on
            your video data.
          </p>
        )}
      </div>

      {/* Video List */}
      {videos.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="mb-4 text-sm font-medium text-text-secondary">
            All Videos
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-text-secondary">
                  <th className="pb-3 font-medium">Video</th>
                  <th className="pb-3 font-medium text-right">Views</th>
                  <th className="pb-3 font-medium text-right">Likes</th>
                  <th className="pb-3 font-medium text-right">Comments</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-border/50 transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary line-clamp-1">
                        {v.title}
                      </p>
                    </td>
                    <td className="py-3 text-right text-text-secondary">
                      {formatNumber(v.viewCount)}
                    </td>
                    <td className="py-3 text-right text-text-secondary">
                      {formatNumber(v.likeCount)}
                    </td>
                    <td className="py-3 text-right text-text-secondary">
                      {formatNumber(v.commentCount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
