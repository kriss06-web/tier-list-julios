export interface VideoItem {
  id: string;
  title: string;
  author: string;
  thumbnailUrl: string;
  maxResThumbnailUrl?: string;
  youtubeUrl: string;
  isCustom?: boolean;
}

export interface TierRank {
  id: string;
  label: string;
  color: string; // Hex color or Tailwind class
  textColor?: string;
  items: VideoItem[];
}

export interface TierListState {
  ranks: TierRank[];
  unrankedItems: VideoItem[];
  title: string;
}

export type ColorPreset = {
  name: string;
  bg: string;
  text: string;
};
