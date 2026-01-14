import React, { useRef, useEffect, useState, useMemo } from 'react';
import { TimelineTrack, TimelineClip } from '../types';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { StopIcon } from './icons/StopIcon';

interface PreviewPlayerProps {
  timelineTracks: TimelineTrack[];
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  playheadPosition: number;
  totalDuration: number;
}

interface ActiveClips {
  video: TimelineClip | null;
  audio: TimelineClip[];
  text: TimelineClip | null;
}

const AudioPlayer: React.FC<{ clip: TimelineClip; playhead: number; isPlaying: boolean; volume: number }> = ({ clip, playhead, isPlaying, volume }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timeInClip = playhead - (clip.startTime ?? 0);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.src !== clip.videoUrl) {
      audio.src = clip.videoUrl;
    }
    
    audio.volume = volume;

    const targetTime = timeInClip + clip.startTime;
    if (Math.abs(audio.currentTime - targetTime) > 0.2) { // Sync if off by > 200ms
      audio.currentTime = targetTime;
    }

    if (isPlaying) {
      audio.play().catch(console.error);
    } else {
      audio.pause();
    }
  }, [clip.videoUrl, clip.startTime, timeInClip, isPlaying, volume]);

  return <audio ref={audioRef} muted={false} playsInline />;
};


export const PreviewPlayer: React.FC<PreviewPlayerProps> = ({
  timelineTracks,
  isPlaying,
  onPlay,
  onPause,
  onStop,
  playheadPosition,
  totalDuration
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeClips, setActiveClips] = useState<ActiveClips>({ video: null, audio: [], text: null });

  useEffect(() => {
    let activeVideo: TimelineClip | null = null;
    let activeText: TimelineClip | null = null;
    const activeAudio: TimelineClip[] = [];

    const findActiveForTrack = (trackClips: TimelineClip[], position: number) => {
        let trackTime = 0;
        for (const clip of trackClips) {
            const clipDuration = clip.endTime - clip.startTime;
            if (position >= trackTime && position < trackTime + clipDuration) {
                return {...clip, _playheadTimeInClip: position - trackTime};
            }
            trackTime += clipDuration;
        }
        return null;
    }

    const videoTracks = timelineTracks.filter(t => t.type === 'video').reverse(); // reverse to check top track first
    const audioTracks = timelineTracks.filter(t => t.type === 'audio');

    for (const track of videoTracks) {
        if (!activeVideo) {
            const foundClip = findActiveForTrack(track.clips.filter(c => c.type === 'video' || c.type === 'image'), playheadPosition);
            if (foundClip) {
                activeVideo = foundClip;
            }
        }
        if (!activeText) {
            const foundClip = findActiveForTrack(track.clips.filter(c => c.type === 'text'), playheadPosition);
            if (foundClip) {
                activeText = foundClip;
            }
        }
    }
    
    for (const track of audioTracks) {
        const foundClip = findActiveForTrack(track.clips, playheadPosition);
        if (foundClip) {
            activeAudio.push(foundClip);
        }
    }

    setActiveClips({ video: activeVideo, audio: activeAudio, text: activeText });

  }, [playheadPosition, timelineTracks]);

  const activeVideoClip = activeClips.video;
  const activeTextClip = activeClips.text;
  const timeInVideoClip = activeVideoClip ? playheadPosition - (activeVideoClip.startTime ?? 0) : 0;
  
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!activeVideoClip) {
      video.pause();
      video.src = '';
      return;
    }
    
    const isNewSource = !video.src.includes(activeVideoClip.videoUrl);
    if(isNewSource) video.src = activeVideoClip.videoUrl;
    
    video.volume = activeVideoClip.volume ?? 1;

    const targetTime = timeInVideoClip + activeVideoClip.startTime;

    // Seek if playhead is significantly different from video's current time
    if (Math.abs(video.currentTime - targetTime) > 0.2) {
      video.currentTime = targetTime;
    }

    if (isPlaying) {
      video.play().catch(console.error);
    } else {
      video.pause();
    }
  }, [activeVideoClip, timeInVideoClip, isPlaying]);
  
  const textStyle: React.CSSProperties = useMemo(() => {
    if (!activeTextClip) return {};
    
    let justifyContent = 'center';
    if (activeTextClip.textAlign === 'left') justifyContent = 'flex-start';
    if (activeTextClip.textAlign === 'right') justifyContent = 'flex-end';
    
    return {
        justifyContent,
        alignItems: 'center', // This could be another property in the future
    };
  }, [activeTextClip]);


  return (
    <div className="bg-black/30 backdrop-blur-md border border-gray-800 p-4 flex flex-col h-full">
      <h2 className="text-xl font-bold mb-4 text-gray-300">Preview</h2>
      <div className="relative aspect-video bg-black overflow-hidden flex-grow border border-gray-800">
        {activeVideoClip?.type === 'image' ? (
          <img src={activeVideoClip.videoUrl} className="w-full h-full object-contain" alt={activeVideoClip.name} />
        ) : (
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            playsInline
          />
        )}
        {activeClips.audio.map(clip => (
            <AudioPlayer key={clip.instanceId} clip={clip} playhead={playheadPosition} isPlaying={isPlaying} volume={clip.volume ?? 1} />
        ))}
        
        {activeTextClip && (
            <div className="absolute inset-0 flex p-8 pointer-events-none" style={textStyle}>
                <span style={{
                    color: activeTextClip.color || '#FFFFFF',
                    fontSize: `${activeTextClip.fontSize || 48}px`,
                    backgroundColor: activeTextClip.backgroundColor || 'transparent',
                    textAlign: activeTextClip.textAlign || 'center',
                    padding: '0.2em 0.4em',
                    lineHeight: 1.2,
                    textShadow: '2px 2px 4px rgba(0,0,0,0.7)'
                }}>
                    {activeTextClip.text}
                </span>
            </div>
        )}

        {!activeVideoClip && !activeTextClip && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500">
            <p>Add clips to the timeline to preview</p>
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="w-full bg-gray-700 h-2">
          <div className="bg-blue-500 h-2" style={{ width: totalDuration > 0 ? `${(playheadPosition / totalDuration) * 100}%` : '0%' }}></div>
        </div>
        <div className="flex justify-center items-center space-x-6 mt-4">
          <button onClick={onStop} className="text-gray-300 hover:text-white transition-colors bg-gray-800/50 hover:bg-gray-700/70 border border-gray-700 w-10 h-10 flex items-center justify-center">
            <StopIcon className="w-5 h-5" />
          </button>
          <button onClick={isPlaying ? onPause : onPlay} className="text-gray-300 hover:text-white transition-colors bg-blue-600 hover:bg-blue-500 disabled:bg-gray-500 disabled:cursor-not-allowed w-16 h-16 flex items-center justify-center" disabled={totalDuration === 0}>
            {isPlaying ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
          </button>
          <div className="text-gray-400 font-mono text-sm w-28 text-center">
            {playheadPosition.toFixed(2)}s / {totalDuration.toFixed(2)}s
          </div>
        </div>
      </div>
    </div>
  );
};