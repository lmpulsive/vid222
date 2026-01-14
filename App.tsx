import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { MediaBin } from './components/MediaBin';
import { PreviewPlayer } from './components/PreviewPlayer';
import { Timeline } from './components/Timeline';
import { INITIAL_MEDIA_CLIPS } from './constants';
import { MediaClip, TimelineClip, TimelineTrack, MediaType } from './types';
import { useHistory } from './hooks/useHistory';
import { Header } from './components/Header';
import { Inspector } from './components/Inspector';

const createMediaClipFromFile = (file: File): Promise<MediaClip> => {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);

        if (file.type.startsWith('video/')) {
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.src = objectUrl;

            video.onloadedmetadata = () => {
                const duration = video.duration;
                video.currentTime = Math.min(1, duration / 2);

                video.onseeked = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        URL.revokeObjectURL(objectUrl);
                        return reject(new Error('Could not get canvas context.'));
                    }
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const thumbnailUrl = canvas.toDataURL('image/jpeg');

                    resolve({
                        id: `uploaded-${file.name}-${Date.now()}`,
                        name: file.name,
                        duration,
                        thumbnailUrl,
                        videoUrl: objectUrl,
                        type: 'video',
                    });
                };
                 video.onerror = (err) => { URL.revokeObjectURL(objectUrl); reject(err); }
            };
            video.onerror = (err) => { URL.revokeObjectURL(objectUrl); reject(err); };
        } else if (file.type.startsWith('image/')) {
            resolve({
                id: `uploaded-${file.name}-${Date.now()}`,
                name: file.name,
                duration: 5, // Default 5s for images
                thumbnailUrl: objectUrl,
                videoUrl: objectUrl,
                type: 'image',
            });
        } else if (file.type.startsWith('audio/')) {
            const audio = document.createElement('audio');
            audio.preload = 'metadata';
            audio.src = objectUrl;
            audio.onloadedmetadata = () => {
                resolve({
                    id: `uploaded-${file.name}-${Date.now()}`,
                    name: file.name,
                    duration: audio.duration,
                    thumbnailUrl: 'https://picsum.photos/seed/audio/200/120', // Placeholder
                    videoUrl: objectUrl,
                    type: 'audio',
                });
            };
            audio.onerror = (err) => { URL.revokeObjectURL(objectUrl); reject(err); }
        } else {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Unsupported file type'));
        }
    });
};


const App: React.FC = () => {
  const [mediaClips, setMediaClips] = useState<MediaClip[]>(INITIAL_MEDIA_CLIPS);
  const { 
    state: timelineTracks, 
    setState: setTimelineTracks, 
    undo, 
    redo, 
    canUndo, 
    canRedo 
  } = useHistory<TimelineTrack[]>([
      { id: 'v1', type: 'video', clips: [] },
      { id: 'a1', type: 'audio', clips: [] },
  ]);
  
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playheadPosition, setPlayheadPosition] = useState(0);
  const [selectedClip, setSelectedClip] = useState<{trackIndex: number, clipIndex: number} | null>(null);
  const [activeTab, setActiveTab] = useState<'media' | 'inspector'>('media');
  
  const derivedSelectedClip = useMemo(() => {
    if (!selectedClip) return null;
    return timelineTracks[selectedClip.trackIndex]?.clips[selectedClip.clipIndex] || null;
  }, [selectedClip, timelineTracks]);

  // Auto-switch to inspector when a clip is selected
  useEffect(() => {
    if (selectedClip) {
        setActiveTab('inspector');
    }
  }, [selectedClip]);

  const totalDuration = useMemo(() => {
    if (timelineTracks.length === 0) return 0;
    const trackDurations = timelineTracks.map(track => 
      track.clips.reduce((acc, clip) => acc + (clip.endTime - clip.startTime), 0)
    );
    return Math.max(0, ...trackDurations);
  }, [timelineTracks]);


  useEffect(() => {
    let animationFrameId: number;
    if (isPlaying) {
      let lastTime = performance.now();
      const animate = (time: number) => {
        const deltaTime = (time - lastTime) / 1000;
        lastTime = time;
        setPlayheadPosition(p => {
          const newPos = p + deltaTime;
          if (newPos >= totalDuration) {
            handleStop();
            return totalDuration;
          }
          return newPos;
        });
        animationFrameId = requestAnimationFrame(animate);
      };
      animationFrameId = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, totalDuration]);
  

  const handleFileUpload = async (file: File) => {
    try {
        const newClip = await createMediaClipFromFile(file);
        setMediaClips(prev => [newClip, ...prev]);
    } catch (error) {
        console.error("Error processing video file:", error);
        alert("There was an error processing the media file. Please try a different file.");
    }
  };

  const handleAddTrack = useCallback((type: 'video' | 'audio') => {
      setTimelineTracks(prev => [
          ...prev,
          { id: `${type.slice(0, 1)}${Date.now()}`, type, clips: [] }
      ]);
  }, [setTimelineTracks]);

  const handleAddTextClip = useCallback(() => {
    const firstVideoTrackIndex = timelineTracks.findIndex(t => t.type === 'video');
    if (firstVideoTrackIndex === -1) {
        alert("Please add a video track first to add a text clip.");
        return;
    }
    
    const now = Date.now();
    const newTextClip: TimelineClip = {
        id: `text-${now}`,
        instanceId: `instance-text-${now}`,
        name: 'New Text',
        duration: 5,
        originalDuration: 5,
        startTime: 0,
        endTime: 5,
        type: 'text',
        text: 'Your Text Here',
        fontSize: 48,
        color: '#FFFFFF',
        textAlign: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        trackId: timelineTracks[firstVideoTrackIndex].id,
        thumbnailUrl: '',
        videoUrl: '',
    };
    
    setTimelineTracks(prev => {
        const newTracks = JSON.parse(JSON.stringify(prev));
        newTracks[firstVideoTrackIndex].clips.push(newTextClip);
        return newTracks;
    });
  }, [timelineTracks, setTimelineTracks]);

  const handleDropClip = useCallback((clip: TimelineClip, trackIndex: number, position: number) => {
    setTimelineTracks(prev => {
        const newTracks = JSON.parse(JSON.stringify(prev));
        const targetTrack = newTracks[trackIndex];
        
        let cumulativeTime = 0;
        let dropIndex = targetTrack.clips.length;
        for (const [i, c] of targetTrack.clips.entries()) {
            const clipDuration = c.endTime - c.startTime;
            if (position < cumulativeTime + clipDuration) {
                dropIndex = i;
                break;
            }
            cumulativeTime += clipDuration;
        }

        targetTrack.clips.splice(dropIndex, 0, clip);
        return newTracks;
    });
  }, [setTimelineTracks]);
  
  const handleMoveClip = useCallback((from: {trackIndex: number, clipIndex: number}, to: {trackIndex: number, clipIndex: number}) => {
    if (from.trackIndex === to.trackIndex && from.clipIndex === to.clipIndex) return;

    setTimelineTracks(prev => {
        const newTracks = JSON.parse(JSON.stringify(prev));
        const [movedClip] = newTracks[from.trackIndex].clips.splice(from.clipIndex, 1);
        
        let finalClipIndex = to.clipIndex;
        if (from.trackIndex === to.trackIndex && from.clipIndex < to.clipIndex) {
            finalClipIndex--;
        }
        
        newTracks[to.trackIndex].clips.splice(finalClipIndex, 0, movedClip);
        return newTracks;
    });

    // Update selection if the moved clip was selected
    if (selectedClip && selectedClip.trackIndex === from.trackIndex && selectedClip.clipIndex === from.clipIndex) {
        setSelectedClip(to);
    }
  }, [setTimelineTracks, selectedClip]);

  const handleClipCrop = useCallback((trackIndex: number, clipIndex: number, startTime: number, endTime: number, isContinuous: boolean) => {
    setTimelineTracks(prev => {
        const newTracks = [...prev];
        const newClips = [...newTracks[trackIndex].clips];
        newClips[clipIndex] = { ...newClips[clipIndex], startTime, endTime };
        newTracks[trackIndex] = { ...newTracks[trackIndex], clips: newClips };
        return newTracks;
    }, isContinuous);
  }, [setTimelineTracks]);
  
  const handleUpdateClip = useCallback((props: Partial<TimelineClip>) => {
    if (!selectedClip) return;
    const { trackIndex, clipIndex } = selectedClip;
    setTimelineTracks(prev => {
        const newTracks = JSON.parse(JSON.stringify(prev));
        const clipToUpdate = newTracks[trackIndex].clips[clipIndex];
        newTracks[trackIndex].clips[clipIndex] = { ...clipToUpdate, ...props };
        return newTracks;
    });
  }, [selectedClip, setTimelineTracks]);

  const handleDeleteClip = useCallback((trackIndex: number, clipIndex: number) => {
    setTimelineTracks(prev => {
        const newTracks = JSON.parse(JSON.stringify(prev));
        newTracks[trackIndex].clips.splice(clipIndex, 1);
        return newTracks;
    });
    setSelectedClip(null);
  }, [setTimelineTracks]);

  const handleDuplicateClip = useCallback((trackIndex: number, clipIndex: number) => {
    setTimelineTracks(prev => {
      const newTracks = JSON.parse(JSON.stringify(prev));
      const originalClip = newTracks[trackIndex].clips[clipIndex];
      const newClip = { ...originalClip, instanceId: `${originalClip.id}-${Date.now()}` };
      newTracks[trackIndex].clips.splice(clipIndex + 1, 0, newClip);
      return newTracks;
    });
  }, [setTimelineTracks]);

  const handlePlay = () => {
    if (totalDuration === 0) return;
    if (playheadPosition >= totalDuration) {
        setPlayheadPosition(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => setIsPlaying(false);
  const handleStop = () => { setIsPlaying(false); setPlayheadPosition(0); };

  const handleSeek = (newPosition: number) => {
    setPlayheadPosition(Math.max(0, Math.min(newPosition, totalDuration)));
  };
  
  const handleSplitClip = useCallback(() => {
    // This is more complex in multi-track, needs re-evaluation based on which clip is active under playhead
    console.log("Split functionality needs to be adapted for multi-track.");
  }, []);

  const canSplit = useMemo(() => {
    // This logic needs to be updated for multi-track
    return false;
  }, [playheadPosition, timelineTracks]);
  
  const TabButton: React.FC<{tabId: 'media' | 'inspector'; children: React.ReactNode}> = ({tabId, children}) => (
      <button 
        onClick={() => setActiveTab(tabId)}
        className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === tabId ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
        }`}
      >
        {children}
      </button>
  );

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col p-4 font-sans">
      <Header undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} onSplit={handleSplitClip} canSplit={canSplit} />
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 grid-rows-[minmax(0,1fr)_auto] gap-4 h-[calc(100vh-80px)]">
        <div className="lg:col-span-1 min-h-[200px] lg:min-h-0 bg-black/30 backdrop-blur-md border border-gray-800 flex flex-col">
          <div className="flex-shrink-0 border-b border-gray-700">
            <TabButton tabId="media">Media</TabButton>
            <TabButton tabId="inspector">Inspector</TabButton>
          </div>
          <div className="flex-grow p-4 overflow-hidden">
            {activeTab === 'media' && <MediaBin clips={mediaClips} onFileUpload={handleFileUpload} />}
            {activeTab === 'inspector' && <Inspector selectedClip={derivedSelectedClip} onUpdateClip={handleUpdateClip} />}
          </div>
        </div>
        <div className="lg:col-span-2 min-h-[300px] lg:min-h-0">
          <PreviewPlayer
            timelineTracks={timelineTracks}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            playheadPosition={playheadPosition}
            totalDuration={totalDuration}
          />
        </div>
        <div className="lg:col-span-3 min-h-[200px]">
          <Timeline
            tracks={timelineTracks}
            onDropClip={handleDropClip}
            onMoveClip={handleMoveClip}
            onClipCrop={handleClipCrop}
            onDeleteClip={handleDeleteClip}
            onDuplicateClip={handleDuplicateClip}
            onSplitClip={handleSplitClip}
            onAddTrack={handleAddTrack}
            onAddTextClip={handleAddTextClip}
            playheadPosition={playheadPosition}
            onSeek={handleSeek}
            onPause={handlePause}
            selectedClip={selectedClip}
            onSelectClip={setSelectedClip}
            canSplit={canSplit}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
