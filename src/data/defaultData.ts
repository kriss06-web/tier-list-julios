import { TierRank, VideoItem, ColorPreset } from '../types';
import rawVideos from './julios_videos.json';

export const INITIAL_VIDEOS: VideoItem[] = rawVideos as VideoItem[];

export const COLOR_PALETTE: ColorPreset[] = [
  { name: 'Rouge Vibrant (S)', bg: '#FF4136', text: '#FFFFFF' },
  { name: 'Orange Feu (A)', bg: '#FF851B', text: '#000000' },
  { name: 'Jaune Or (B)', bg: '#FFDC00', text: '#000000' },
  { name: 'Vert Lime (C)', bg: '#2ECC40', text: '#000000' },
  { name: 'Bleu Cyan (D)', bg: '#0074D9', text: '#FFFFFF' },
  { name: 'Violet Élite (S+)', bg: '#B10DC9', text: '#FFFFFF' },
  { name: 'Rose Bonbon (GOD)', bg: '#F012BE', text: '#FFFFFF' },
  { name: 'Teal Menthe', bg: '#39CCCC', text: '#000000' },
  { name: 'Gris Neutre (E)', bg: '#AAAAAA', text: '#000000' },
  { name: 'Noir Sombre (F/Trash)', bg: '#333333', text: '#FFFFFF' },
  { name: 'Indigo Mystique', bg: '#5856D6', text: '#FFFFFF' },
  { name: 'Ambre Chaud', bg: '#D97706', text: '#000000' },
];

export const DEFAULT_RANKS: TierRank[] = [
  {
    id: 'rank-s',
    label: 'S',
    color: '#FF4136',
    textColor: '#FFFFFF',
    items: [],
  },
  {
    id: 'rank-a',
    label: 'A',
    color: '#FF851B',
    textColor: '#000000',
    items: [],
  },
  {
    id: 'rank-b',
    label: 'B',
    color: '#FFDC00',
    textColor: '#000000',
    items: [],
  },
  {
    id: 'rank-c',
    label: 'C',
    color: '#2ECC40',
    textColor: '#000000',
    items: [],
  },
  {
    id: 'rank-d',
    label: 'D',
    color: '#0074D9',
    textColor: '#FFFFFF',
    items: [],
  },
];
