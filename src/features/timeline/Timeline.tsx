import React, { useState, useRef, useMemo, useEffect } from 'react';
import { TimelineClip, DragData, TimelineTrack } from '../../types';
import { DeleteIcon } from '../../components/icons/DeleteIcon';
import { ContextMenu, ContextMenuItem } from '../../components/ContextMenu';
import { DuplicateIcon } from '../../components/icons/DuplicateIcon';
import { SplitIcon } from '../../components/icons/SplitIcon';
import { VideoTrackIcon } from '../../components/icons/VideoTrackIcon';
import { AudioTrackIcon } from '../../components/icons/AudioTrackIcon';
import { TextIcon } from '../../components/icons/TextIcon';
import { ZoomInIcon } from '../../components/icons/ZoomInIcon';
import { ZoomOutIcon } from '../../components/icons/ZoomOutIcon';
import { AudioWaveform } from '../../components/AudioWaveform';
import { FitToViewIcon } from '../../components/icons/FitToViewIcon';

interface TimelineProps {
  tracks: TimelineTrack[];
  onDropClip: (clip: TimelineClip, trackIndex: number, position: number) => void;
  onMoveClip: (from: {trackIndex: number, clipIndex: number}, to: {trackIndex: number, clipIndex: number}) => void;
  onClipCrop: (trackIndex: number, clipIndex: number, startTime: number, endTime: number, isContinuous: boolean) => void;
  onDeleteClip: (trackIndex: number, clipIndex: number) => void;
  onDuplicateClip: (trackIndex: number, clipIndex: number) => void;
  onSplitClip: () => void;
  onAddTrack: (type: 'video' | 'audio') => void;
  onDeleteTrack: (trackIndex: number) => void;
  onAddTextClip: () => void;
  playheadPosition: number;
  onSeek: (position: number) => void;
  onPause: () => void;
  selectedClip: { trackIndex: number; clipIndex: number } | null;
  onSelectClip: (selection: { trackIndex: number; clipIndex: number } | null) => void;
  canSplit: boolean;
  zoomLevel: number;
  onZoomChange: (zoomLevel: number) => void;
  isPlaying: boolean;
}

const BASE_TIMELINE_SCALE = 25; // pixels per second at zoomLevel 1
const SNAP_THRESHOLD = 10; // pixels
const TRACK_HEADER_WIDTH = 120; // width of the track header in pixels
const TRACK_HEIGHT = 96; // h-24 in tailwind

const TimelineClipItem: React.FC<{ 
    clip: TimelineClip;
    trackIndex: number; 
    clipIndex: number;
    isSelected: boolean;
    onSelect: () => void;
    onCropStart: (
      trackIndex: number,
      clipIndex: number, 
      edge: 'start' | 'end', 
      e: React.MouseEvent<HTMLDivElement>
    ) => void;
    onDelete: (trackIndex: number, clipIndex: number) => void;
    onContextMenu: (event: React.MouseEvent, trackIndex: number, clipIndex: number) => void;
    timelineScale: number;
    style?: React.CSSProperties;
}> = ({ clip, trackIndex, clipIndex, isSelected, onSelect, onCropStart, onDelete, onContextMenu, timelineScale, style }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = 'move';
    const dragData: DragData = { clip, source: 'timeline', from: { trackIndex, clipIndex } };
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
  };
  
  const croppedDuration = clip.endTime - clip.startTime;

  const clipClasses = isSelected 
    ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-black/50'
    : 'border-gray-600';

  return (
    <div
      draggable
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onDragStart={handleDragStart}
      onContextMenu={(e) => onContextMenu(e, trackIndex, clipIndex)}
      className={`absolute top-1/2 -translate-y-1/2 group p-2 h-20 flex items-start justify-start cursor-grab active:cursor-grabbing transition-all bg-gray-700/80 border ${clipClasses}`}
      style={{ 
        width: `${croppedDuration * timelineScale}px`, 
        minWidth: '40px',
        ...style 
      }}
    >
       <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(trackIndex, clipIndex);
        }}
        className="absolute top-1 right-1 z-20 p-0 bg-red-600/90 hover:bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110 w-5 h-5 flex items-center justify-center"
        aria-label={`Delete clip ${clip.name}`}
      >
        <DeleteIcon className="w-3 h-3" />
      </button>

      {/* Crop Handles */}
      <div 
        onMouseDown={(e) => onCropStart(trackIndex, clipIndex, 'start', e)}
        className="absolute top-0 left-0 h-full w-2 bg-yellow-400/80 cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity z-10"
      />
      <div 
        onMouseDown={(e) => onCropStart(trackIndex, clipIndex, 'end', e)}
        className="absolute top-0 right-0 h-full w-2 bg-yellow-400/80 cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity z-10"
      />
      
      {clip.type === 'text' && (
         <div className="flex items-center justify-center w-full h-full text-white overflow-hidden pointer-events-none bg-gray-800/50">
           <TextIcon className="w-4 h-4 mr-2 flex-shrink-0" />
           <p className="text-xs font-semibold truncate">{clip.text}</p>
         </div>
      )}

      {clip.type === 'audio' && (
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none p-2">
            <AudioWaveform audioUrl={clip.videoUrl} />
        </div>
      )}

      {clip.type !== 'audio' && clip.type !== 'text' && <img src={clip.thumbnailUrl} alt={clip.name} className="h-full w-16 object-cover mr-2 pointer-events-none" />}
      
      <div className="text-white overflow-hidden pointer-events-none relative z-10">
        <p className="text-xs font-bold truncate">{clip.name}</p>
        <p className="text-xs text-gray-300">{croppedDuration.toFixed(1)}s</p>
      </div>
    </div>
  );
};

export const Timeline: React.FC<TimelineProps> = ({ tracks, onDropClip, onMoveClip, onClipCrop, onDeleteClip, onDuplicateClip, onSplitClip, onAddTrack, onDeleteTrack, onAddTextClip, playheadPosition, onSeek, onPause, selectedClip, onSelectClip, canSplit, zoomLevel, onZoomChange, isPlaying }) => {
  const timelineScale = BASE_TIMELINE_SCALE * zoomLevel;
  const [dragOverInfo, setDragOverInfo] = useState<{trackIndex: number, position: number} | null>(null);
  const [draggedClip, setDraggedClip] = useState<TimelineClip | null>(null);
  const [snapLinePosition, setSnapLinePosition] = useState<number | null>(null);
  const [croppingInfo, setCroppingInfo] = useState<{ x: number; text: string; } | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    type: 'clip' | 'track';
    trackIndex: number | null;
    clipIndex: number | null;
  }>({ visible: false, x: 0, y: 0, type: 'clip', trackIndex: null, clipIndex: null });
  const timelineContentRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const prevZoomRef = useRef(zoomLevel);
  const zoomFromUI = useRef(false);
  const fitToViewTriggered = useRef(false);

  const totalDuration = useMemo(() => {
    return Math.max(...tracks.flatMap(track => {
      if (track.clips.length === 0) return 0;
      let trackTime = 0;
      track.clips.forEach(clip => {
        trackTime += (clip.endTime - clip.startTime);
      });
      return trackTime;
    }), 0);
  }, [tracks]);

  const snapPointsInPx = useMemo(() => {
    const points = new Set<number>([0]);
    tracks.forEach(track => {
      let cumulativeTime = 0;
      track.clips.forEach(clip => {
        points.add(cumulativeTime * timelineScale);
        const clipDuration = clip.endTime - clip.startTime;
        cumulativeTime += clipDuration;
        points.add(cumulativeTime * timelineScale);
      });
    });
    return Array.from(points);
  }, [tracks, timelineScale]);
  
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (prevZoomRef.current !== zoomLevel) {
        if (fitToViewTriggered.current) {
            container.scrollLeft = 0;
            fitToViewTriggered.current = false;
        } else if (zoomFromUI.current) { // Zoom from UI buttons/slider
            const viewportCenter = container.clientWidth / 2;
            container.scrollLeft = (playheadPosition * timelineScale) - viewportCenter;
            zoomFromUI.current = false;
        }
    }
    prevZoomRef.current = zoomLevel;
  }, [zoomLevel, timelineScale, playheadPosition]);
  
  useEffect(() => {
    if (isPlaying) {
        const container = scrollContainerRef.current;
        if (!container) return;

        const playheadPx = (playheadPosition * timelineScale) + TRACK_HEADER_WIDTH;
        
        const containerWidth = container.clientWidth;
        const scrollLeft = container.scrollLeft;
        const scrollThreshold = containerWidth * 0.2; // 20% buffer from edges

        if (playheadPx > scrollLeft + containerWidth - scrollThreshold) {
            container.scrollTo({
                left: playheadPx - containerWidth / 2,
                behavior: 'smooth',
            });
        } else if (playheadPx < scrollLeft + scrollThreshold && scrollLeft > 0) {
            container.scrollTo({
                left: playheadPx - containerWidth / 2,
                behavior: 'smooth',
            });
        }
    }
  }, [isPlaying, playheadPosition, timelineScale]);


  const handleCropStart = (
    trackIndex: number,
    clipIndex: number,
    edge: 'start' | 'end', 
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectClip({trackIndex, clipIndex});

    const initialMouseX = e.clientX;
    const clip = tracks[trackIndex].clips[clipIndex];
    const { startTime, endTime, originalDuration } = clip;
    
    let clipStartPx = 0;
    for (let i = 0; i < clipIndex; i++) {
        clipStartPx += (tracks[trackIndex].clips[i].endTime - tracks[trackIndex].clips[i].startTime) * timelineScale;
    }
    
    const currentSnapPoints = [...snapPointsInPx, playheadPosition * timelineScale];

    const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - initialMouseX;
        let currentEdgePx = (edge === 'start' ? clipStartPx : clipStartPx + (endTime - startTime) * timelineScale) + deltaX;

        let snapped = false;
        for (const snapPoint of currentSnapPoints) {
            if (Math.abs(currentEdgePx - snapPoint) < SNAP_THRESHOLD) {
                currentEdgePx = snapPoint;
                setSnapLinePosition(snapPoint + TRACK_HEADER_WIDTH);
                snapped = true;
                break;
            }
        }
        if (!snapped) setSnapLinePosition(null);

        const finalDeltaX = currentEdgePx - (edge === 'start' ? clipStartPx : clipStartPx + (endTime - startTime) * timelineScale);
        const deltaSeconds = finalDeltaX / timelineScale;
        
        let newStartTime = startTime;
        let newEndTime = endTime;

        if (edge === 'start') {
            newStartTime = Math.max(0, startTime + deltaSeconds);
            newStartTime = Math.min(newStartTime, endTime - 0.5);
        } else {
            newEndTime = Math.min(originalDuration, endTime + deltaSeconds);
            newEndTime = Math.max(newEndTime, startTime + 0.5);
        }

        const newDuration = newEndTime - newStartTime;
        setCroppingInfo({ x: currentEdgePx + TRACK_HEADER_WIDTH, text: `${newDuration.toFixed(2)}s` });
        onClipCrop(trackIndex, clipIndex, newStartTime, newEndTime, true);
    };

    const handleMouseUp = () => {
      setSnapLinePosition(null);
      setCroppingInfo(null);
      const finalClip = tracks[trackIndex].clips[clipIndex];
      onClipCrop(trackIndex, clipIndex, finalClip.startTime, finalClip.endTime, false);
      
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  const closeContextMenu = () => {
    setContextMenu({ visible: false, x: 0, y: 0, type: 'clip', trackIndex: null, clipIndex: null });
  };
  
  const handleClipContextMenu = (event: React.MouseEvent, trackIndex: number, clipIndex: number) => {
    event.preventDefault();
    event.stopPropagation();
    onSelectClip({trackIndex, clipIndex});
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY,
      type: 'clip',
      trackIndex,
      clipIndex,
    });
  };

  const handleTrackContextMenu = (event: React.MouseEvent, trackIndex: number) => {
    event.preventDefault();
    event.stopPropagation();
    setContextMenu({
        visible: true,
        x: event.clientX,
        y: event.clientY,
        type: 'track',
        trackIndex,
        clipIndex: null,
    });
  };

  const contextMenuItems: ContextMenuItem[] = useMemo(() => {
    if (!contextMenu.visible || contextMenu.trackIndex === null) return [];

    if (contextMenu.type === 'clip' && contextMenu.clipIndex !== null) {
        return [
            { label: 'Split at Playhead', icon: <SplitIcon />, onClick: onSplitClip, disabled: !canSplit },
            { label: 'Duplicate', icon: <DuplicateIcon />, onClick: () => onDuplicateClip(contextMenu.trackIndex!, contextMenu.clipIndex!) },
            { label: 'Delete Clip', icon: <DeleteIcon className="w-4 h-4" />, onClick: () => onDeleteClip(contextMenu.trackIndex!, contextMenu.clipIndex!) },
        ];
    }

    if (contextMenu.type === 'track') {
        return [
            { label: 'Delete Track', icon: <DeleteIcon className="w-4 h-4" />, onClick: () => onDeleteTrack(contextMenu.trackIndex!) },
        ];
    }

    return [];
  }, [contextMenu, canSplit, onSplitClip, onDuplicateClip, onDeleteClip, onDeleteTrack]);

  const handleTimelineDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.dataTransfer.types.includes('application/json') && !draggedClip) {
        try {
            const dragDataJSON = e.dataTransfer.getData('application/json');
            if (dragDataJSON) {
                const dragData: DragData = JSON.parse(dragDataJSON);
                setDraggedClip(dragData.clip);
            }
        } catch (error) {
            console.error("Could not parse drag data on enter", error);
        }
    }
  };

  const handleTimelineDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
      if (!scrollContainerRef.current?.contains(e.relatedTarget as Node)) {
          setDraggedClip(null);
          setDragOverInfo(null);
          setSnapLinePosition(null);
      }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, trackIndex: number) => {
    e.preventDefault();
    if (!draggedClip) return;

    const targetTrackType = tracks[trackIndex].type;
    const clipType = draggedClip.type;
    const isCompatible = !(targetTrackType === 'audio' && clipType !== 'audio') && !(targetTrackType === 'video' && clipType === 'audio');
    
    if (!isCompatible) {
      setDragOverInfo(null);
      return;
    }
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;

    let targetX = x;
    let snapped = false;
    for (const snapPoint of snapPointsInPx) {
        if (Math.abs(x - snapPoint) < SNAP_THRESHOLD) {
            targetX = snapPoint;
            setSnapLinePosition(targetX + TRACK_HEADER_WIDTH);
            snapped = true;
            break;
        }
    }
    if (!snapped) setSnapLinePosition(null);
    
    const positionInSeconds = targetX / timelineScale;
    setDragOverInfo({ trackIndex, position: Math.max(0, positionInSeconds) });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, trackIndex: number) => {
    e.preventDefault();
    const dragDataJSON = e.dataTransfer.getData('application/json');
    if (!dragDataJSON) return;

    const dragData: DragData = JSON.parse(dragDataJSON);
    const clip = dragData.clip;
    const position = dragOverInfo?.position ?? 0;

    const targetTrackType = tracks[trackIndex].type;
    const clipType = clip.type;

    if (targetTrackType === 'audio' && (clipType !== 'audio')) {
      // This case should be prevented by handleDragOver, but as a fallback.
    } else if (targetTrackType === 'video' && (clipType === 'audio')) {
      // This case should be prevented by handleDragOver, but as a fallback.
    } else {
      if (dragData.source === 'media-bin') {
        const newClip: TimelineClip = {
          ...clip,
          instanceId: `instance-${clip.id}-${Date.now()}`,
          startTime: 0,
          endTime: clip.duration,
          originalDuration: clip.duration,
          trackId: tracks[trackIndex].id,
        };
        onDropClip(newClip, trackIndex, position);
      } else if (dragData.source === 'timeline') {
        const from = dragData.from;
        let cumulativeTime = 0;
        let dropIndex = tracks[trackIndex].clips.length;
        for (const [i, c] of tracks[trackIndex].clips.entries()) {
            const clipDuration = c.endTime - c.startTime;
            if (position < cumulativeTime + clipDuration / 2) {
                dropIndex = i;
                break;
            }
            cumulativeTime += clipDuration;
        }
        onMoveClip(from, {trackIndex, clipIndex: dropIndex});
      }
    }
    
    setDraggedClip(null);
    setDragOverInfo(null);
    setSnapLinePosition(null);
  };
  
  const handleSeekerMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    onPause();
    const timelineContent = timelineContentRef.current;
    if (!timelineContent) return;

    const rect = timelineContent.getBoundingClientRect();

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const x = moveEvent.clientX - rect.left - TRACK_HEADER_WIDTH;
      const newPosition = Math.max(0, x / timelineScale);
      onSeek(newPosition);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    const x = e.clientX - rect.left - TRACK_HEADER_WIDTH;
    onSeek(Math.max(0, x / timelineScale));
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  const handleTimelineClick = (e: React.MouseEvent) => {
      if(e.target === scrollContainerRef.current) {
          onSelectClip(null);
      }
  }

  const handleWheel = (e: React.WheelEvent) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    e.preventDefault();
    container.scrollLeft += e.deltaX + e.deltaY;
  };

  const handleUIZoom = (newZoom: number) => {
      zoomFromUI.current = true;
      onZoomChange(newZoom);
  }

  const handleFitToView = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    if (totalDuration <= 0) {
        onZoomChange(1);
        return;
    }

    const availableWidth = container.clientWidth - TRACK_HEADER_WIDTH;
    if (availableWidth <= 0) return;

    const requiredScale = availableWidth / totalDuration;
    const newZoom = requiredScale / BASE_TIMELINE_SCALE;
    
    fitToViewTriggered.current = true;
    onZoomChange(newZoom);
  }

  const timelineContentWidth = useMemo(() => Math.max((totalDuration * timelineScale) + TRACK_HEADER_WIDTH + 200, scrollContainerRef.current?.clientWidth ?? 0), [totalDuration, timelineScale]);

  return (
    <div className="bg-black/30 backdrop-blur-md border border-gray-800 flex flex-col h-full">
      <div className="flex justify-between items-center p-2 border-b border-gray-700">
          <h2 className="text-xl font-bold text-gray-300">Timeline</h2>
          <div className="flex space-x-4 items-center">
            <div className="flex items-center space-x-2">
                <button onClick={() => handleUIZoom(zoomLevel / 1.5)} className="p-1 bg-gray-700/60 hover:bg-gray-600/80 border border-gray-600" aria-label="Zoom Out"><ZoomOutIcon className="w-4 h-4" /></button>
                <input
                    type="range"
                    min="0.25"
                    max="10"
                    step="0.01"
                    value={zoomLevel}
                    onChange={(e) => handleUIZoom(parseFloat(e.target.value))}
                    className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    aria-label="Timeline Zoom"
                />
                <button onClick={() => handleUIZoom(zoomLevel * 1.5)} className="p-1 bg-gray-700/60 hover:bg-gray-600/80 border border-gray-600" aria-label="Zoom In"><ZoomInIcon className="w-4 h-4" /></button>
                <button onClick={handleFitToView} className="p-1 bg-gray-700/60 hover:bg-gray-600/80 border border-gray-600" aria-label="Fit to View"><FitToViewIcon className="w-4 h-4" /></button>
            </div>
            <div className="flex space-x-2">
              <button onClick={onAddTextClip} className="flex items-center space-x-1 bg-gray-700/60 hover:bg-gray-600/80 text-gray-300 font-bold p-1 px-2 text-xs border border-gray-600">
                  <TextIcon className="w-3 h-3" /><span>Add Text</span>
              </button>
              <button onClick={() => onAddTrack('video')} className="flex items-center space-x-1 bg-gray-700/60 hover:bg-gray-600/80 text-gray-300 font-bold p-1 px-2 text-xs border border-gray-600">
                  <VideoTrackIcon className="w-3 h-3" /><span>Add Video Track</span>
              </button>
              <button onClick={() => onAddTrack('audio')} className="flex items-center space-x-1 bg-gray-700/60 hover:bg-gray-600/80 text-gray-300 font-bold p-1 px-2 text-xs border border-gray-600">
                  <AudioTrackIcon className="w-3 h-3" /><span>Add Audio Track</span>
              </button>
            </div>
          </div>
      </div>
      <div
        ref={scrollContainerRef}
        onClick={handleTimelineClick}
        onWheel={handleWheel}
        onDragEnter={handleTimelineDragEnter}
        onDragLeave={handleTimelineDragLeave}
        className="flex-grow overflow-auto relative"
      >
        <div 
            style={{ width: `${timelineContentWidth}px`}}
            className="relative h-full"
        >
          <div ref={timelineContentRef} className="absolute inset-0" onMouseDown={handleSeekerMouseDown}>
            {/* Timeline Grid */}
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: Math.ceil(timelineContentWidth / (timelineScale)) }).map((_, i) => (
                <div
                  key={i}
                  className={`absolute top-0 h-full border-l ${i % 5 === 0 ? 'border-gray-600' : 'border-gray-700/50'}`}
                  style={{ left: `${(i * timelineScale) + TRACK_HEADER_WIDTH}px` }}
                >
                    {i % 5 === 0 && <span className="absolute top-0 left-1 text-xs text-gray-500">{i}s</span>}
                </div>
              ))}
            </div>
            
            <div className="relative pt-6"> {/* Add padding top for time markers */}
                {tracks.map((track, trackIndex) => {
                  let cumulativeWidth = 0;
                   const isDropTarget = dragOverInfo?.trackIndex === trackIndex;
                    let isCompatible = false;
                    if (draggedClip && isDropTarget) {
                        const clipType = draggedClip.type;
                        if (!(track.type === 'audio' && clipType !== 'audio') && !(track.type === 'video' && clipType === 'audio')) {
                            isCompatible = true;
                        }
                    }
                  return (
                    <div
                      key={track.id}
                      className="relative border-b border-gray-700 flex"
                      style={{ height: `${TRACK_HEIGHT}px`}}
                    >
                      <div onContextMenu={(e) => handleTrackContextMenu(e, trackIndex)} className="sticky left-0 z-20 flex-shrink-0 h-full bg-gray-900/95 backdrop-blur-sm text-white p-2 flex flex-col items-center justify-center border-r border-gray-700" style={{width: `${TRACK_HEADER_WIDTH}px`}}>
                         {track.type === 'video' ? <VideoTrackIcon className="w-5 h-5 mb-1 text-blue-300" /> : <AudioTrackIcon className="w-5 h-5 mb-1 text-green-300" />}
                         <p className="text-xs font-bold truncate">{(track.type === 'video' ? 'Video' : 'Audio') + ` ${trackIndex + 1}`}</p>
                      </div>
                      <div 
                        onDragOver={(e) => handleDragOver(e, trackIndex)}
                        onDrop={(e) => handleDrop(e, trackIndex)}
                        className={`relative flex-grow h-full transition-colors ${isDropTarget && isCompatible ? 'bg-blue-900/20' : ''}`}
                      >
                          {track.clips.map((clip, clipIndex) => {
                            const clipComponent = (
                              <TimelineClipItem
                                key={clip.instanceId}
                                clip={clip}
                                trackIndex={trackIndex}
                                clipIndex={clipIndex}
                                isSelected={selectedClip?.trackIndex === trackIndex && selectedClip?.clipIndex === clipIndex}
                                onSelect={() => onSelectClip({trackIndex, clipIndex})}
                                onCropStart={handleCropStart}
                                onDelete={onDeleteClip}
                                onContextMenu={handleClipContextMenu}
                                timelineScale={timelineScale}
                                style={{ left: `${cumulativeWidth}px` }}
                              />
                            );
                            cumulativeWidth += (clip.endTime - clip.startTime) * timelineScale;
                            return clipComponent;
                          })}
                          {isDropTarget && isCompatible && draggedClip && (
                            <div
                                className="absolute top-1/2 -translate-y-1/2 h-20 bg-blue-500/40 pointer-events-none border-2 border-dashed border-blue-400 z-10"
                                style={{
                                    left: `${dragOverInfo.position * timelineScale}px`,
                                    width: `${(draggedClip.endTime - draggedClip.startTime) * timelineScale}px`
                                }}
                            />
                          )}
                      </div>
                    </div>
                  )
                })}
            </div>

            {/* Playhead */}
            <div
              className="absolute top-0 h-full w-0.5 bg-yellow-400 pointer-events-none z-30"
              style={{ left: `${(playheadPosition * timelineScale) + TRACK_HEADER_WIDTH}px` }}
            >
              <div className="absolute -top-0.5 -left-1.5 w-4 h-4 bg-yellow-400" style={{clipPath: 'polygon(50% 100%, 0 0, 100% 0)'}} />
            </div>

            {/* Snap Line */}
            {snapLinePosition !== null && (
              <div
                className="absolute top-0 h-full w-px bg-purple-400/80 pointer-events-none z-20"
                style={{ left: `${snapLinePosition}px` }}
              />
            )}

            {/* Cropping Info */}
            {croppingInfo && (
                <div 
                  className="absolute top-1/2 z-40 bg-black/80 text-white text-xs font-mono p-1 pointer-events-none -translate-y-full"
                  style={{left: `${croppingInfo.x}px`}}
              >
                  {croppingInfo.text}
              </div>
            )}
          </div>
        </div>
      </div>
      {contextMenu.visible && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenuItems}
          onClose={closeContextMenu}
        />
      )}
    </div>
  );
};
