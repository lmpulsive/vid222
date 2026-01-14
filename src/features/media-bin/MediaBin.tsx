
import React, { useRef, useState, useMemo } from 'react';
import { MediaClip, DragData, TimelineClip } from '../../types';
import { UploadIcon } from '../../components/icons/UploadIcon';
import { VideoTrackIcon } from '../../components/icons/VideoTrackIcon';
import { AudioTrackIcon } from '../../components/icons/AudioTrackIcon';
import { ImageIcon } from '../../components/icons/ImageIcon';
import { ContextMenu, ContextMenuItem } from '../../components/ContextMenu';
import { DeleteIcon } from '../../components/icons/DeleteIcon';
import { StlIcon } from '../../components/icons/StlIcon';

interface MediaBinProps {
  clips: MediaClip[];
  templates: MediaClip[];
  onFileUpload: (file: File) => void;
  onDeleteMediaClip: (clipId: string) => void;
  onDeleteTemplate: (clipId: string) => void;
}

const MediaBinClip: React.FC<{ clip: MediaClip; onContextMenu: (e: React.MouseEvent, clip: MediaClip, isTemplate: boolean) => void; isTemplate?: boolean }> = ({ clip, onContextMenu, isTemplate = false }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = 'move';
    const dragClip: Partial<TimelineClip> = { ...clip, instanceId: `instance-${clip.id}-${Date.now()}` };
    const dragData: DragData = { clip: dragClip as TimelineClip, source: isTemplate ? 'template' : 'media-bin', from: { trackIndex: -1, clipIndex: -1 } };
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
  };

  const typeIcon = {
    video: <VideoTrackIcon className="w-4 h-4 text-blue-300" />,
    audio: <AudioTrackIcon className="w-4 h-4 text-green-300" />,
    image: <ImageIcon className="w-4 h-4 text-purple-300" />,
    stl: <StlIcon className="w-4 h-4 text-gray-300" />,
    social: <div className="text-[10px] font-bold text-blue-400">SOC</div>,
    text: <div className="text-[10px] font-bold text-white">TXT</div>
  }[clip.type];

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onContextMenu={(e) => onContextMenu(e, clip, isTemplate)}
      className="bg-gray-800/50 border border-gray-700 p-2 cursor-grab active:cursor-grabbing flex flex-col items-center space-y-2 transition-all hover:bg-gray-700/50 rounded-lg group"
    >
      <div className="relative w-full h-20 bg-black/40 rounded overflow-hidden flex items-center justify-center">
        {clip.thumbnailUrl ? (
          <img src={clip.thumbnailUrl} alt={clip.name} className="w-full h-full object-contain" />
        ) : (
          <div className="text-gray-600 uppercase text-xs font-bold">{clip.type}</div>
        )}
        <div className="absolute bottom-1 right-1 bg-black/70 p-1 rounded backdrop-blur">
            {typeIcon}
        </div>
      </div>
      <div className="text-center w-full px-1">
        <p className="text-[10px] font-semibold truncate text-gray-300 group-hover:text-white">{clip.name}</p>
        <p className="text-[8px] text-gray-500 uppercase">{clip.duration.toFixed(1)}s</p>
      </div>
    </div>
  );
};

export const MediaBin: React.FC<MediaBinProps> = ({ clips, templates, onFileUpload, onDeleteMediaClip, onDeleteTemplate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeSubTab, setActiveSubTab] = useState<'assets' | 'templates'>('assets');
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    clip: MediaClip | null;
    isTemplate: boolean;
  }>({ visible: false, x: 0, y: 0, clip: null, isTemplate: false });

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileUpload(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleContextMenu = (e: React.MouseEvent, clip: MediaClip, isTemplate: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY, clip, isTemplate });
  };

  const closeContextMenu = () => setContextMenu({ visible: false, x: 0, y: 0, clip: null, isTemplate: false });
  
  const contextMenuItems: ContextMenuItem[] = useMemo(() => {
    if (!contextMenu.clip) return [];
    return [
      {
        label: contextMenu.isTemplate ? 'Delete Template' : 'Remove Asset',
        icon: <DeleteIcon className="w-4 h-4" />,
        onClick: () => contextMenu.isTemplate ? onDeleteTemplate(contextMenu.clip!.id) : onDeleteMediaClip(contextMenu.clip!.id),
      }
    ];
  }, [contextMenu.clip, contextMenu.isTemplate, onDeleteMediaClip, onDeleteTemplate]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-gray-800 pb-2">
        <div className="flex gap-4">
            <button 
                onClick={() => setActiveSubTab('assets')}
                className={`text-xs font-bold uppercase tracking-wider pb-1 transition-colors ${activeSubTab === 'assets' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}
            >
                Assets
            </button>
            <button 
                onClick={() => setActiveSubTab('templates')}
                className={`text-xs font-bold uppercase tracking-wider pb-1 transition-colors ${activeSubTab === 'templates' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}
            >
                Templates
            </button>
        </div>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="video/mp4,video/webm,video/ogg,image/jpeg,image/png,image/gif,audio/mpeg,audio/wav,audio/ogg,.stl"
        />
        <button onClick={handleUploadClick} className="p-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded border border-gray-700">
          <UploadIcon className="w-3 h-3"/>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto flex-grow pr-2 content-start">
        {activeSubTab === 'assets' ? (
            clips.map((clip) => <MediaBinClip key={clip.id} clip={clip} onContextMenu={handleContextMenu} />)
        ) : (
            templates.length > 0 ? (
                templates.map((clip) => <MediaBinClip key={clip.id} clip={clip} onContextMenu={handleContextMenu} isTemplate={true} />)
            ) : (
                <div className="col-span-3 text-center py-10 text-gray-600 text-xs">
                    No templates saved yet.<br/>Create one in the inspector!
                </div>
            )
        )}
      </div>

      {contextMenu.visible && (
        <ContextMenu x={contextMenu.x} y={contextMenu.y} items={contextMenuItems} onClose={closeContextMenu} />
      )}
    </div>
  );
};
