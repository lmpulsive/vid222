export type MediaType = 'video' | 'audio' | 'image' | 'text';

export interface MediaClip {
  id: string;
  name: string;
  duration: number; // in seconds
  thumbnailUrl: string;
  videoUrl: string;
  type: MediaType;
  volume?: number;
  // Text-specific properties
  text?: string;
  fontSize?: number;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  backgroundColor?: string;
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
  type: 'video' | 'audio'; // A track can hold video/image or audio
  clips: TimelineClip[];
}

export interface DragData {
  clip: TimelineClip; // Use TimelineClip as it has all properties
  source: 'media-bin' | 'timeline';
  from: {
    trackIndex: number;
    clipIndex: number;
  }
}