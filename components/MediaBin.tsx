import React, { useRef } from 'react';
import { MediaClip, DragData, TimelineClip } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { VideoTrackIcon } from './icons/VideoTrackIcon';
import { AudioTrackIcon } from './icons/AudioTrackIcon';
import { ImageIcon } from './icons/ImageIcon';

interface MediaBinProps {
  clips: MediaClip[];
  onFileUpload: (file: File) => void;
}

const MediaBinClip: React.FC<{ clip: MediaClip }> = ({ clip }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = 'move';
    // Create a partial TimelineClip for drag data
    const dragClip: Partial<TimelineClip> = { ...clip, instanceId: `instance-${clip.id}-${Date.now()}` };
    const dragData: DragData = { clip: dragClip as TimelineClip, source: 'media-bin', from: { trackIndex: -1, clipIndex: -1 } };
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
  };

  const typeIcon = {
    video: <VideoTrackIcon className="w-4 h-4 text-blue-300" />,
    audio: <AudioTrackIcon className="w-4 h-4 text-green-300" />,
    image: <ImageIcon className="w-4 h-4 text-purple-300" />,
    text: null
  }[clip.type];

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="bg-gray-800/50 border border-gray-700 p-2 cursor-grab active:cursor-grabbing flex flex-col items-center space-y-2 transition-transform hover:scale-105"
    >
      <div className="relative w-full h-20">
        <img src={clip.thumbnailUrl} alt={clip.name} className="w-full h-full object-cover" />
        <div className="absolute bottom-1 right-1 bg-black/50 p-0.5">
            {typeIcon}
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold truncate w-32">{clip.name}</p>
        <p className="text-xs text-gray-400">{clip.duration.toFixed(1)}s</p>
      </div>
    </div>
  );
};

export const MediaBin: React.FC<MediaBinProps> = ({ clips, onFileUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
    // Reset file input to allow uploading the same file again
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-300">Media Bin</h2>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="video/mp4,video/webm,video/ogg,image/jpeg,image/png,image/gif,audio/mpeg,audio/wav,audio/ogg"
        />
        <button 
          onClick={handleUploadClick} 
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-3 transition-colors text-sm"
        >
          <UploadIcon className="w-4 h-4"/>
          <span>Upload Media</span>
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto flex-grow pr-2">
        {clips.map((clip) => (
          <MediaBinClip key={clip.id} clip={clip} />
        ))}
      </div>
    </div>
  );
};
