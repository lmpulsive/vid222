
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { MediaBin } from './features/media-bin/MediaBin';
import { PreviewPlayer } from './features/preview/PreviewPlayer';
import { Timeline } from './features/timeline/Timeline';
import { INITIAL_MEDIA_CLIPS, DEFAULT_TEMPLATES } from './constants';
import { MediaClip, TimelineClip, TimelineTrack, ProjectSettings } from './types';
import { useHistory } from './hooks/useHistory';
import { Header } from './components/Header';
import { Inspector } from './features/inspector/Inspector';
import { ProjectSettingsPanel } from './features/project/ProjectSettingsPanel';
import { createTimelineClip, processFileToMediaClip } from './utils/clipUtils';

const App: React.FC = () => {
  const [mediaClips, setMediaClips] = useState<MediaClip[]>(INITIAL_MEDIA_CLIPS);
  const [templates, setTemplates] = useState<MediaClip[]>(() => {
    const saved = localStorage.getItem('vcomposer_templates');
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed.length > 0 ? parsed : DEFAULT_TEMPLATES;
  });

  const [projectSettings, setProjectSettings] = useState<ProjectSettings>({
    aspectRatio: '16:9',
    resolution: '1080p',
    fps: 30,
    format: 'mp4'
  });

  const { state: timelineTracks, setState: setTimelineTracks, undo, redo, canUndo, canRedo } = useHistory<TimelineTrack[]>([
    { id: 'v1', type: 'video', clips: [] },
    { id: 'v2', type: 'video', clips: [] },
    { id: 'a1', type: 'audio', clips: [] },
  ]);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadPosition, setPlayheadPosition] = useState(0);
  const [selectedClipCoords, setSelectedClipCoords] = useState<{trackIndex: number, clipIndex: number} | null>(null);
  const [activeTab, setActiveTab] = useState<'media' | 'inspector' | 'project'>('media');
  const [zoomLevel, setZoomLevel] = useState(1);
  
  const derivedSelectedClip = useMemo(() => {
    if (!selectedClipCoords) return null;
    return timelineTracks[selectedClipCoords.trackIndex]?.clips[selectedClipCoords.clipIndex] || null;
  }, [selectedClipCoords, timelineTracks]);

  useEffect(() => {
    if (selectedClipCoords) setActiveTab('inspector');
  }, [selectedClipCoords]);

  useEffect(() => {
    localStorage.setItem('vcomposer_templates', JSON.stringify(templates));
  }, [templates]);

  const totalDuration = useMemo(() => {
    return Math.max(0, ...timelineTracks.map(t => t.clips.reduce((acc, c) => acc + (c.endTime - c.startTime), 0)));
  }, [timelineTracks]);

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();
    if (isPlaying) {
      const animate = (time: number) => {
        const deltaTime = (time - lastTime) / 1000;
        lastTime = time;
        setPlayheadPosition(p => {
          const newPos = p + deltaTime;
          if (newPos >= totalDuration && totalDuration > 0) { setIsPlaying(false); return totalDuration; }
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
      const clip = await processFileToMediaClip(file);
      setMediaClips(prev => [clip, ...prev]);
    } catch (e) { alert("Error uploading file."); }
  };

  const handleSaveTemplate = useCallback((clip: TimelineClip) => {
    const template: MediaClip = {
      ...clip,
      id: `template-${Date.now()}`,
      name: `Template: ${clip.name}`
    };
    setTemplates(prev => [template, ...prev]);
    alert("Saved as template!");
  }, []);

  const handleAddSocialClip = useCallback(() => {
    const defaultTweet = INITIAL_MEDIA_CLIPS.find(c => c.id === 'social-template-1');
    if (!defaultTweet) return;

    setTimelineTracks(prev => {
      const newTracks = JSON.parse(JSON.stringify(prev));
      const targetIdx = newTracks.findIndex((t: any) => t.type === 'video');
      if (targetIdx === -1) return prev;
      
      const clip = createTimelineClip(defaultTweet, newTracks[targetIdx].id, playheadPosition);
      newTracks[targetIdx].clips.push(clip);
      return newTracks;
    });
  }, [playheadPosition, setTimelineTracks]);

  const handleUpdateClip = useCallback((props: Partial<TimelineClip>) => {
    if (!selectedClipCoords) return;
    setTimelineTracks(prev => {
      const newTracks = JSON.parse(JSON.stringify(prev));
      const track = newTracks[selectedClipCoords.trackIndex];
      const clip = track.clips[selectedClipCoords.clipIndex];
      newTracks[selectedClipCoords.trackIndex].clips[selectedClipCoords.clipIndex] = { ...clip, ...props };
      return newTracks;
    });
  }, [selectedClipCoords, setTimelineTracks]);

  const handleAddTextClip = useCallback(() => {
    setTimelineTracks(prev => {
      const newTracks = JSON.parse(JSON.stringify(prev));
      const targetIdx = newTracks.findIndex((t: any) => t.type === 'video');
      if (targetIdx === -1) return prev;

      const media: MediaClip = {
        id: `text-${Date.now()}`,
        name: 'New Text',
        duration: 5,
        type: 'text',
        text: 'YOUR TEXT HERE',
        fontSize: 48,
        color: '#FFFFFF',
        backgroundColor: 'rgba(0,0,0,0.5)',
        thumbnailUrl: '', videoUrl: ''
      };

      const clip = createTimelineClip(media, newTracks[targetIdx].id, playheadPosition);
      newTracks[targetIdx].clips.push(clip);
      return newTracks;
    });
  }, [playheadPosition, setTimelineTracks]);

  const handleExport = () => {
    alert(`Rendering project at ${projectSettings.resolution} / ${projectSettings.aspectRatio}...\nThis may take a few minutes depending on your browser's resources.`);
  };

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col p-4 font-sans overflow-hidden">
      <Header undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} onSplit={() => {}} canSplit={false} />
      
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-4 gap-4 h-[calc(100vh-100px)]">
        {/* Sidebar */}
        <div className="lg:col-span-1 bg-black/30 backdrop-blur-md border border-gray-800 flex flex-col rounded-xl overflow-hidden">
          <div className="flex border-b border-gray-800">
            <button onClick={() => setActiveTab('media')} className={`flex-1 py-3 text-[10px] font-bold uppercase ${activeTab === 'media' ? 'bg-gray-800 text-blue-400' : 'text-gray-500'}`}>Library</button>
            <button onClick={() => setActiveTab('inspector')} className={`flex-1 py-3 text-[10px] font-bold uppercase ${activeTab === 'inspector' ? 'bg-gray-800 text-blue-400' : 'text-gray-500'}`}>Edit</button>
            <button onClick={() => setActiveTab('project')} className={`flex-1 py-3 text-[10px] font-bold uppercase ${activeTab === 'project' ? 'bg-gray-800 text-blue-400' : 'text-gray-500'}`}>Project</button>
          </div>
          <div className="flex-grow p-4 overflow-hidden">
            {activeTab === 'media' && (
              <MediaBin 
                clips={mediaClips} 
                templates={templates} 
                onFileUpload={handleFileUpload} 
                onDeleteMediaClip={id => setMediaClips(p => p.filter(c => c.id !== id))}
                onDeleteTemplate={id => setTemplates(p => p.filter(c => c.id !== id))}
              />
            )}
            {activeTab === 'inspector' && (
              <Inspector selectedClip={derivedSelectedClip} onUpdateClip={handleUpdateClip} onSaveTemplate={handleSaveTemplate} />
            )}
            {activeTab === 'project' && (
              <ProjectSettingsPanel settings={projectSettings} onUpdate={s => setProjectSettings(p => ({...p, ...s}))} onExport={handleExport} />
            )}
          </div>
        </div>

        {/* Preview & Timeline */}
        <div className="lg:col-span-3 flex flex-col gap-4 overflow-hidden">
          <div className="flex-grow h-2/3">
            <PreviewPlayer
              timelineTracks={timelineTracks}
              isPlaying={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onStop={() => { setIsPlaying(false); setPlayheadPosition(0); }}
              playheadPosition={playheadPosition}
              totalDuration={totalDuration}
              selectedClip={derivedSelectedClip}
              onUpdateClip={handleUpdateClip}
              aspectRatio={projectSettings.aspectRatio}
            />
          </div>

          <div className="h-1/3 min-h-[250px] relative">
            <Timeline
              tracks={timelineTracks}
              onDropClip={(c, ti, p) => setTimelineTracks(prev => {
                const nt = JSON.parse(JSON.stringify(prev));
                nt[ti].clips.push(c);
                return nt;
              })}
              onMoveClip={(f, t) => setTimelineTracks(prev => {
                const nt = JSON.parse(JSON.stringify(prev));
                const [c] = nt[f.trackIndex].clips.splice(f.clipIndex, 1);
                nt[t.trackIndex].clips.splice(t.clipIndex, 0, c);
                return nt;
              })}
              onClipCrop={(ti, ci, s, e, cont) => setTimelineTracks(prev => {
                const nt = [...prev];
                nt[ti].clips[ci] = { ...nt[ti].clips[ci], startTime: s, endTime: e };
                return nt;
              }, cont)}
              onDeleteClip={(ti, ci) => setTimelineTracks(prev => {
                const nt = JSON.parse(JSON.stringify(prev));
                nt[ti].clips.splice(ci, 1);
                return nt;
              })}
              onDuplicateClip={(ti, ci) => setTimelineTracks(prev => {
                const nt = JSON.parse(JSON.stringify(prev));
                const c = nt[ti].clips[ci];
                nt[ti].clips.splice(ci + 1, 0, { ...c, instanceId: `dup-${Date.now()}` });
                return nt;
              })}
              onSplitClip={() => {}}
              onAddTrack={type => setTimelineTracks(p => [...p, { id: `t-${Date.now()}`, type, clips: [] }])}
              onDeleteTrack={i => setTimelineTracks(p => p.filter((_, idx) => idx !== i))}
              onAddTextClip={handleAddTextClip} 
              playheadPosition={playheadPosition}
              onSeek={setPlayheadPosition}
              onPause={() => setIsPlaying(false)}
              selectedClip={selectedClipCoords}
              onSelectClip={setSelectedClipCoords}
              canSplit={false}
              zoomLevel={zoomLevel}
              onZoomChange={setZoomLevel}
              isPlaying={isPlaying}
            />
            
            <div className="absolute right-8 bottom-8 flex flex-col gap-3 z-50">
              <button 
                onClick={handleAddSocialClip}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold p-3 rounded-full shadow-2xl transition-all hover:scale-110 flex items-center gap-2 group"
                title="Add Tweet Overlay"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                <span className="text-xs pr-2 hidden group-hover:block">TWEET</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
