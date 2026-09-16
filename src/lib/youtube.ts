import { YouTubeChannelStats, YouTubeVideo, YouTubeComment } from "./types";

const YT_BASE = "https://www.googleapis.com/youtube/v3";

export async function getChannelStats(
  apiKey: string,
  channelId: string
): Promise<YouTubeChannelStats | null> {
  try {
    const res = await fetch(
      `${YT_BASE}/channels?part=snippet,statistics,brandingSettings&id=${channelId}&key=${apiKey}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const ch = data.items?.[0];
    if (!ch) return null;

    return {
      subscriberCount: ch.statistics?.subscriberCount || "0",
      viewCount: ch.statistics?.viewCount || "0",
      videoCount: ch.statistics?.videoCount || "0",
      title: ch.snippet?.title || "",
      description: ch.snippet?.description || "",
      thumbnailUrl:
        ch.snippet?.thumbnails?.high?.url ||
        ch.snippet?.thumbnails?.default?.url ||
        "",
      bannerUrl: ch.brandingSettings?.image?.bannerExternalUrl || "",
    };
  } catch {
    return null;
  }
}

export async function getChannelStatsByUsername(
  apiKey: string,
  handle: string
): Promise<YouTubeChannelStats | null> {
  try {
    const res = await fetch(
      `${YT_BASE}/channels?part=snippet,statistics,brandingSettings&forHandle=${handle}&key=${apiKey}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const ch = data.items?.[0];
    if (!ch) return null;

    return {
      subscriberCount: ch.statistics?.subscriberCount || "0",
      viewCount: ch.statistics?.viewCount || "0",
      videoCount: ch.statistics?.videoCount || "0",
      title: ch.snippet?.title || "",
      description: ch.snippet?.description || "",
      thumbnailUrl:
        ch.snippet?.thumbnails?.high?.url ||
        ch.snippet?.thumbnails?.default?.url ||
        "",
      bannerUrl: ch.brandingSettings?.image?.bannerExternalUrl || "",
    };
  } catch {
    return null;
  }
}

export async function getRecentVideos(
  apiKey: string,
  channelId: string,
  maxResults: number = 10
): Promise<YouTubeVideo[]> {
  try {
    const searchRes = await fetch(
      `${YT_BASE}/search?channelId=${channelId}&part=snippet&type=video&order=date&maxResults=${maxResults}&key=${apiKey}`
    );
    if (!searchRes.ok) return [];
    const searchData = await searchRes.json();
    const videoIds = searchData.items
      ?.map((item: { id: { videoId: string } }) => item.id.videoId)
      .join(",");

    if (!videoIds) return [];

    const videosRes = await fetch(
      `${YT_BASE}/videos?part=snippet,statistics,contentDetails&id=${videoIds}&key=${apiKey}`
    );
    if (!videosRes.ok) return [];
    const videosData = await videosRes.json();

    return (
      videosData.items?.map(
        (v: {
          id: string;
          snippet: {
            title: string;
            description: string;
            publishedAt: string;
            thumbnails: { high?: { url: string }; default?: { url: string } };
            tags?: string[];
          };
          statistics: {
            viewCount: string;
            likeCount: string;
            commentCount: string;
          };
          contentDetails: { duration: string };
        }) => ({
          id: v.id,
          title: v.snippet.title,
          description: v.snippet.description,
          thumbnailUrl:
            v.snippet.thumbnails?.high?.url ||
            v.snippet.thumbnails?.default?.url ||
            "",
          publishedAt: v.snippet.publishedAt,
          viewCount: v.statistics?.viewCount || "0",
          likeCount: v.statistics?.likeCount || "0",
          commentCount: v.statistics?.commentCount || "0",
          duration: v.contentDetails?.duration || "",
          tags: v.snippet.tags,
        })
      ) || []
    );
  } catch {
    return [];
  }
}

export async function getVideoComments(
  apiKey: string,
  videoId: string,
  maxResults: number = 50
): Promise<YouTubeComment[]> {
  try {
    const res = await fetch(
      `${YT_BASE}/commentThreads?part=snippet&videoId=${videoId}&maxResults=${maxResults}&order=relevance&key=${apiKey}`
    );
    if (!res.ok) return [];
    const data = await res.json();

    return (
      data.items?.map(
        (item: {
          id: string;
          snippet: {
            topLevelComment: {
              snippet: {
                authorDisplayName: string;
                authorProfileImageUrl: string;
                textDisplay: string;
                likeCount: number;
                publishedAt: string;
              };
            };
          };
        }) => ({
          id: item.id,
          authorDisplayName:
            item.snippet.topLevelComment.snippet.authorDisplayName,
          authorProfileImageUrl:
            item.snippet.topLevelComment.snippet.authorProfileImageUrl,
          textDisplay: item.snippet.topLevelComment.snippet.textDisplay,
          likeCount: item.snippet.topLevelComment.snippet.likeCount,
          publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
          videoId,
        })
      ) || []
    );
  } catch {
    return [];
  }
}

export async function getAllVideoComments(
  apiKey: string,
  channelId: string,
  maxVideos: number = 5
): Promise<YouTubeComment[]> {
  const videos = await getRecentVideos(apiKey, channelId, maxVideos);
  const allComments: YouTubeComment[] = [];

  for (const video of videos) {
    const comments = await getVideoComments(apiKey, video.id, 20);
    comments.forEach((c) => {
      c.videoTitle = video.title;
    });
    allComments.push(...comments);
  }

  return allComments;
}
