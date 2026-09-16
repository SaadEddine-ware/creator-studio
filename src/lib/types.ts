export interface CreatorProfile {
  name: string;
  channelUrl: string;
  channelHandle: string;
  youtubeUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  language: string;
  country: string;
}

export interface AppConfig {
  creator: CreatorProfile;
  youtubeApiKey: string;
  ollamaHost: string;
  ollamaModel: string;
}

export interface YouTubeChannelStats {
  subscriberCount: string;
  viewCount: string;
  videoCount: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  bannerUrl: string;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  viewCount: string;
  likeCount: string;
  commentCount: string;
  duration: string;
  tags?: string[];
}

export interface YouTubeComment {
  id: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  textDisplay: string;
  likeCount: number;
  publishedAt: string;
  videoId: string;
  videoTitle?: string;
  sentiment?: "positive" | "neutral" | "negative";
  aiReply?: string;
}

export interface SentimentStats {
  positive: number;
  neutral: number;
  negative: number;
  total: number;
}

export interface AIGenerationResult {
  text: string;
  type: string;
  timestamp: number;
}
