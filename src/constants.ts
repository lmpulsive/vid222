
import { MediaClip } from './types';

export const INITIAL_MEDIA_CLIPS: MediaClip[] = [
  {
    id: 'clip-1',
    name: 'Forest Waterfall',
    duration: 15,
    thumbnailUrl: 'https://picsum.photos/seed/clip1/200/120',
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    type: 'video',
  },
  {
    id: 'clip-2',
    name: 'Driving Animation',
    duration: 5,
    thumbnailUrl: 'https://picsum.photos/seed/clip2/200/120',
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    type: 'video',
  },
  {
    id: 'social-template-1',
    name: 'Default Tweet Overlay',
    duration: 10,
    thumbnailUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    videoUrl: '',
    type: 'social',
    socialPlatform: 'twitter',
    authorName: 'Gemini AI',
    authorHandle: '@google_gemini',
    authorAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Gemini',
    text: 'Check out this amazing video composition! 🚀✨ #VideoEditing #AI',
    timestamp: 'Just now',
    likes: '1.2M',
    x: 50,
    y: 80,
    scale: 0.8,
    opacity: 0.95
  },
  {
    id: 'clip-6',
    name: 'Upbeat Funk Music',
    duration: 20,
    thumbnailUrl: 'https://picsum.photos/seed/audio1/200/120',
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    type: 'audio',
  },
  {
    id: 'clip-7',
    name: 'Mountain Landscape',
    duration: 5,
    thumbnailUrl: 'https://picsum.photos/seed/image1/1280/720',
    videoUrl: 'https://picsum.photos/seed/image1/1280/720',
    type: 'image',
  },
];

export const DEFAULT_TEMPLATES: MediaClip[] = [
  {
    id: 'tpl-tweet-blue',
    name: 'Verified Tweet',
    duration: 8,
    thumbnailUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Blue',
    videoUrl: '',
    type: 'social',
    socialPlatform: 'twitter',
    authorName: 'Verified User',
    authorHandle: '@verified',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Verified',
    text: 'This is a verified template for your reactions! 💎',
    timestamp: '5m',
    likes: '45.2k',
    x: 50,
    y: 50,
    scale: 1,
    opacity: 1
  }
];
