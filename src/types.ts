
export type MediaType = 'video' | 'audio' | 'image' | 'text' | 'stl' | 'social';
export type SocialPlatform = 'twitter' | 'instagram' | 'tiktok';
export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export interface ProjectSettings {
  aspectRatio: AspectRatio;
  resolution: '720p' | '1080p' | '4k';
  fps: 24 | 30 | 60;
  format: 'mp4' | 'webm';
}

export interface MediaClip {
  id: string;
  name: string;
  duration: number; // in seconds
  thumbnailUrl: string;
  videoUrl: string;
  type: MediaType;
  volume?: number;
  
  // Transform properties for canvas positioning
  x?: number; // percentage 0-100
  y?: number; // percentage 0-100
  width?: number; // percentage 0-100
  height?: number; // percentage 0-100
  scale?: number;
  opacity?: number;
  rotation?: number;

  // Text-specific properties
  text?: string;
  fontSize?: number;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  backgroundColor?: string;

  // Social-specific properties
  authorName?: string;
  authorHandle?: string;
  authorAvatar?: string;
  socialPlatform?: SocialPlatform;
  timestamp?: string;
  likes?: string;
}

export interface TimelineClip extends MediaClip {
  instanceId: string;
  trackId: string;
  startTime: number;
  endTime: number;
  originalDuration: number;
}

export interface TimelineTrack {
  id: string;
  type: 'video' | 'audio'; 
  clips: TimelineClip[];
}

export interface DragData {
  clip: TimelineClip;
  source: 'media-bin' | 'timeline' | 'template';
  from: {
    trackIndex: number;
    clipIndex: number;
  }
}
