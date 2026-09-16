"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Eye,
  Video,
  Clock,
  Sparkles,
  TrendingUp,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import StatCard from "@/components/StatCard";
import VideoCard from "@/components/VideoCard";
import { YouTubeChannelStats, YouTubeVideo } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import { getChannelStatsByUsername, getRecentVideos } from "@/lib/youtube";

export default function DashboardPage() {
  const [channelStats, setChannelStats] =
    useState<YouTubeChannelStats | null>(null);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState("");
  const [hasApi, setHasApi] = useState(false);

  const loadData = useCallback(async (key: string) => {
    if (!key) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const stats = await getChannelStatsByUsername(key, "@Black.Online");
    if (stats) {
      setChannelStats(stats);
      // We need channel ID for videos, but we got stats by handle
      // For now use the handle approach
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("yt_api_key") || process.env.NEXT_PUBLIC_YT_API_KEY || "";
    setApiKey(stored);
    setHasApi(!!stored);
    if (stored) loadData(stored);
  }, [loadData]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text-primary">
            Welcome back, {channelStats?.title || "Creator"}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Here&apos;s what&apos;s happening with your channel today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasApi && (
            <a
              href="https://studio.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              <ExternalLink className="h-4 w-4" />
              YouTube Studio
            </a>
          )}
          <button
            onClick={() => loadData(apiKey)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-burgundy/10 px-4 py-2.5 text-sm font-medium text-burgundy transition-colors hover:bg-burgundy/20 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {!hasApi ? (
        /* No API Key State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 py-20">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-burgundy/10">
            <Sparkles className="h-7 w-7 text-burgundy" />
          </div>
          <h2 className="mb-2 text-lg font-semibold text-text-primary">
            Connect Your YouTube Channel
          </h2>
          <p className="mb-6 max-w-sm text-center text-sm text-text-secondary">
            Add your YouTube API key in Settings to see real analytics, video
            data, and AI-powered insights.
          </p>
          <Link
            href="/settings"
            className="rounded-lg bg-burgundy px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-burgundy-hover"
          >
            Go to Settings
          </Link>
        </div>
      ) : loading ? (
        /* Loading State */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Subscribers"
              value={channelStats?.subscriberCount || "0"}
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              label="Total Views"
              value={channelStats?.viewCount || "0"}
              icon={<Eye className="h-4 w-4" />}
            />
            <StatCard
              label="Videos"
              value={channelStats?.videoCount || "0"}
              icon={<Video className="h-4 w-4" />}
            />
            <StatCard
              label="Channel"
              value={channelStats?.title || "N/A"}
              icon={<TrendingUp className="h-4 w-4" />}
            />
          </div>

          {/* Channel Info Card */}
          {channelStats && (
            <div className="rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center gap-4">
                {channelStats.thumbnailUrl && (
                  <img
                    src={channelStats.thumbnailUrl}
                    alt={channelStats.title}
                    className="h-16 w-16 rounded-full border-2 border-burgundy/20"
                  />
                )}
                <div>
                  <h2 className="font-display text-lg font-semibold text-text-primary">
                    {channelStats.title}
                  </h2>
                  <p className="text-sm text-text-secondary line-clamp-2">
                    {channelStats.description
                      ? channelStats.description.slice(0, 200)
                      : "No description"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recent Videos */}
          {videos.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-text-primary">
                  Recent Videos
                </h2>
                <span className="text-xs text-text-secondary">
                  Last {videos.length} uploads
                </span>
              </div>
              <div className="space-y-3">
                {videos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Quick AI Actions */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Quick AI Actions
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <a
            href="/content"
            className="group flex items-center gap-3 rounded-xl border border-border bg-background/50 p-4 transition-all hover:border-burgundy/30 hover:bg-burgundy/5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-burgundy/10 text-burgundy transition-colors group-hover:bg-burgundy/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">
                Generate Titles
              </p>
              <p className="text-xs text-text-secondary">
                AI-powered title ideas
              </p>
            </div>
          </a>
          <a
            href="/content"
            className="group flex items-center gap-3 rounded-xl border border-border bg-background/50 p-4 transition-all hover:border-burgundy/30 hover:bg-burgundy/5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 text-info transition-colors group-hover:bg-info/20">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">
                Write Script
              </p>
              <p className="text-xs text-text-secondary">
                Full video scripts
              </p>
            </div>
          </a>
          <a
            href="/analytics"
            className="group flex items-center gap-3 rounded-xl border border-border bg-background/50 p-4 transition-all hover:border-burgundy/30 hover:bg-burgundy/5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success transition-colors group-hover:bg-success/20">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">
                View Analytics
              </p>
              <p className="text-xs text-text-secondary">
                Channel performance
              </p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
