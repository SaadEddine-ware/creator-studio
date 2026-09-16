"use client";

import Image from "next/image";
import { YouTubeVideo } from "@/lib/types";
import { formatNumber, timeAgo, truncate } from "@/lib/utils";
import { Eye, ThumbsUp, MessageCircle } from "lucide-react";

interface VideoCardProps {
  video: YouTubeVideo;
  onClick?: () => void;
}

export default function VideoCard({ video, onClick }: VideoCardProps) {
  return (
    <div
      onClick={onClick}
      className="group flex gap-4 rounded-xl border border-border bg-surface p-4 transition-all duration-200 hover:border-burgundy/20 cursor-pointer"
    >
      <div className="relative h-24 w-40 flex-shrink-0 overflow-hidden rounded-lg bg-white/5">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center text-text-secondary text-xs">
            No thumbnail
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <h3 className="text-sm font-medium text-text-primary line-clamp-2">
            {truncate(video.title, 80)}
          </h3>
          <p className="mt-1 text-xs text-text-secondary">
            {timeAgo(video.publishedAt)}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-text-secondary">
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {formatNumber(video.viewCount)}
          </span>
          <span className="flex items-center gap-1">
            <ThumbsUp className="h-3 w-3" />
            {formatNumber(video.likeCount)}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3 w-3" />
            {formatNumber(video.commentCount)}
          </span>
        </div>
      </div>
    </div>
  );
}
