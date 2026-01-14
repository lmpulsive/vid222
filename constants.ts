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
    id: 'clip-3',
    name: 'Nature Scene',
    duration: 15,
    thumbnailUrl: 'https://picsum.photos/seed/clip3/200/120',
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    type: 'video',
  },
    {
    id: 'clip-4',
    name: 'Elephant Dream',
    duration: 15,
    thumbnailUrl: 'https://picsum.photos/seed/clip4/200/120',
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    type: 'video',
  },
  {
    id: 'clip-5',
    name: 'Big Buck Bunny',
    duration: 10,
    thumbnailUrl: 'https://picsum.photos/seed/clip5/200/120',
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    type: 'video',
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
    duration: 5, // Default duration for images
    thumbnailUrl: 'https://picsum.photos/seed/image1/1280/720',
    videoUrl: 'https://picsum.photos/seed/image1/1280/720',
    type: 'image',
  },
];
