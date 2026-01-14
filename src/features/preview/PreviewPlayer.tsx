
import React, { useRef, useEffect, useState, useMemo } from 'react';
import { TimelineTrack, TimelineClip, AspectRatio } from '../../types';
import { PlayIcon } from '../../components/icons/PlayIcon';
import { PauseIcon } from '../../components/icons/PauseIcon';
import { StopIcon } from '../../components/icons/StopIcon';
import { SocialOverlay } from '../../components/SocialOverlay';

interface PreviewPlayerProps {
  timelineTracks: TimelineTrack[];
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  playheadPosition: number;
  totalDuration: number;
  selectedClip: TimelineClip | null;
  onUpdateClip: (props: Partial<TimelineClip>) => void;
  aspectRatio: AspectRatio;
}

const AudioPlayer: React.FC<{ clip: TimelineClip; playhead: number; isPlaying: boolean; volume: number }> = ({ clip, playhead, isPlaying, volume }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timeInClip = playhead - (clip.startTime ?? 0);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.src !== clip.videoUrl) audio.src = clip.videoUrl;
    audio.volume = volume;
    const targetTime = timeInClip + clip.startTime;
    if (Math.abs(audio.currentTime - targetTime) > 0.2) audio.currentTime = targetTime;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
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
  totalDuration,
  selectedClip,
  onUpdateClip,
  aspectRatio
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeLayers, setActiveLayers] = useState<TimelineClip[]>([]);

  const aspectStyles: Record<AspectRatio, string> = {
    '16:9': 'aspect-video',
    '9:16': 'aspect-[9/16]',
    '1:1': 'aspect-square',
    '4:5': 'aspect-[4/5]',
  };

  useEffect(() => {
    const layers: TimelineClip[] = [];
    const findActiveForTrack = (trackClips: TimelineClip[], position: number) => {
      let trackTime = 0;
      for (const clip of trackClips) {
        const clipDuration = clip.endTime - clip.startTime;
        if (position >= trackTime && position < trackTime + clipDuration) {
          return { ...clip, _playheadTimeInClip: position - trackTime };
        }
        trackTime += clipDuration;
      }
      return null;
    };

    timelineTracks.forEach(track => {
      const active = findActiveForTrack(track.clips, playheadPosition);
      if (active) layers.push(active);
    });
    
    setActiveLayers(layers);
  }, [playheadPosition, timelineTracks]);

  const activeVideoClip = useMemo(() => activeLayers.find(l => l.type === 'video' || l.type === 'image' || l.type === 'stl'), [activeLayers]);
  const overlays = useMemo(() => activeLayers.filter(l => l.type === 'text' || l.type === 'social'), [activeLayers]);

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
    const timeInVideoClip = playheadPosition - (activeVideoClip.startTime ?? 0);
    const targetTime = timeInVideoClip + activeVideoClip.startTime;
    if (Math.abs(video.currentTime - targetTime) > 0.2) video.currentTime = targetTime;
    if (isPlaying) video.play().catch(() => {});
    else video.pause();
  }, [activeVideoClip, playheadPosition, isPlaying]);

  const handleDragLayer = (e: React.MouseEvent, layerId: string) => {
    if (!containerRef.current) return;
    const layer = activeLayers.find(l => l.instanceId === layerId);
    if (!layer) return;

    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = layer.x ?? 50;
    const initialY = layer.y ?? 50;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = ((moveEvent.clientX - startX) / rect.width) * 100;
      const dy = ((moveEvent.clientY - startY) / rect.height) * 100;
      onUpdateClip({ x: Math.max(0, Math.min(100, initialX + dx)), y: Math.max(0, Math.min(100, initialY + dy)) });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleResizeLayer = (e: React.MouseEvent, layerId: string) => {
    e.stopPropagation();
    if (!containerRef.current) return;
    const layer = activeLayers.find(l => l.instanceId === layerId);
    if (!layer) return;

    const initialMouseX = e.clientX;
    const initialMouseY = e.clientY;
    const initialScale = layer.scale ?? 1;
    
    // Calculate the center of the element in client coordinates
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + (layer.x ?? 50) * rect.width / 100;
    const centerY = rect.top + (layer.y ?? 50) * rect.height / 100;

    // Distance from mouse to center at start
    const startDist = Math.sqrt(Math.pow(initialMouseX - centerX, 2) + Math.pow(initialMouseY - centerY, 2));

    const onMouseMove = (moveEvent: MouseEvent) => {
      const currentDist = Math.sqrt(Math.pow(moveEvent.clientX - centerX, 2) + Math.pow(moveEvent.clientY - centerY, 2));
      const scaleFactor = currentDist / startDist;
      const newScale = Math.max(0.1, Math.min(10, initialScale * scaleFactor));
      onUpdateClip({ scale: newScale });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="bg-black/30 backdrop-blur-md border border-gray-800 p-4 flex flex-col h-full overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-300">Composition Preview</h2>
        <div className="bg-gray-800 text-gray-400 text-[10px] px-2 py-0.5 rounded border border-gray-700 font-mono">
          {aspectRatio}
        </div>
      </div>
      
      <div className="flex-grow flex items-center justify-center overflow-hidden bg-black/40 rounded-lg p-2">
        <div 
          ref={containerRef} 
          className={`relative ${aspectStyles[aspectRatio]} bg-black shadow-2xl overflow-hidden border border-gray-800 max-h-full max-w-full`}
        >
          {(activeVideoClip?.type === 'image' || activeVideoClip?.type === 'stl') ? (
            <img src={activeVideoClip.videoUrl} className="w-full h-full object-contain pointer-events-none" />
          ) : (
            <video ref={videoRef} className="w-full h-full object-contain pointer-events-none" playsInline />
          )}

          {activeLayers.filter(l => l.type === 'audio').map(clip => (
              <AudioPlayer key={clip.instanceId} clip={clip} playhead={playheadPosition} isPlaying={isPlaying} volume={clip.volume ?? 1} />
          ))}
          
          {overlays.map(layer => {
            const isSelected = selectedClip?.instanceId === layer.instanceId;
            const style: React.CSSProperties = {
              position: 'absolute',
              left: `${layer.x ?? 50}%`,
              top: `${layer.y ?? 50}%`,
              transform: `translate(-50%, -50%) scale(${layer.scale ?? 1})`,
              opacity: layer.opacity ?? 1,
              cursor: isSelected ? 'move' : 'pointer',
              zIndex: 10,
              border: isSelected ? '2px solid #3b82f6' : '1px solid transparent',
              userSelect: 'none'
            };

            return (
              <div 
                key={layer.instanceId} 
                style={style}
                onMouseDown={(e) => handleDragLayer(e, layer.instanceId)}
              >
                {layer.type === 'social' ? (
                  <SocialOverlay clip={layer} />
                ) : (
                  <div style={{
                    color: layer.color || '#FFFFFF',
                    fontSize: `${layer.fontSize || 48}px`,
                    backgroundColor: layer.backgroundColor || 'transparent',
                    textAlign: layer.textAlign || 'center',
                    padding: '0.2em 0.4em',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.7)',
                    whiteSpace: 'nowrap'
                  }}>
                    {layer.text}
                  </div>
                )}
                {isSelected && (
                  <div 
                    className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-se-resize shadow-md z-20 hover:scale-125 transition-transform"
                    onMouseDown={(e) => handleResizeLayer(e, layer.instanceId)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <div className="w-full bg-gray-700 h-1">
          <div className="bg-blue-500 h-1" style={{ width: totalDuration > 0 ? `${(playheadPosition / totalDuration) * 100}%` : '0%' }}></div>
        </div>
        <div className="flex justify-center items-center space-x-6 mt-4">
          <button onClick={onStop} className="text-gray-300 hover:text-white transition-colors bg-gray-800/50 hover:bg-gray-700/70 border border-gray-700 w-10 h-10 flex items-center justify-center rounded">
            <StopIcon className="w-4 h-4" />
          </button>
          <button onClick={isPlaying ? onPause : onPlay} className="text-white transition-colors bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 w-14 h-14 flex items-center justify-center rounded-full shadow-lg" disabled={totalDuration === 0}>
            {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
          </button>
          <div className="text-gray-400 font-mono text-xs w-24 text-center">
            {playheadPosition.toFixed(2)}s
          </div>
        </div>
      </div>
    </div>
  );
};
