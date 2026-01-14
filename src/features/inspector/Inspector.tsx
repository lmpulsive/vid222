
import React from 'react';
import { TimelineClip, SocialPlatform } from '../../types';

interface InspectorProps {
  selectedClip: TimelineClip | null;
  onUpdateClip: (props: Partial<TimelineClip>) => void;
  onSaveTemplate?: (clip: TimelineClip) => void;
}

const PropertyRow: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
    <div className="grid grid-cols-3 items-center gap-2 mb-3">
        <label className="text-xs text-gray-400 col-span-1 truncate">{label}</label>
        <div className="col-span-2">
            {children}
        </div>
    </div>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input
        {...props}
        className="bg-gray-900 border border-gray-700 text-white text-xs w-full px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded"
    />
);

const ColorInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <div className="relative w-full h-8">
        <input
            type="color"
            {...props}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div 
            className="w-full h-full border border-gray-700 rounded pointer-events-none"
            style={{ backgroundColor: props.value as string }}
        />
    </div>
);

const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select
        {...props}
        className="bg-gray-900 border border-gray-700 text-white text-xs w-full px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none rounded"
    />
);

export const Inspector: React.FC<InspectorProps> = ({ selectedClip, onUpdateClip, onSaveTemplate }) => {
  if (!selectedClip) {
    return (
      <div className="text-gray-500 h-full flex flex-col items-center justify-center text-center p-4">
        <div className="w-12 h-12 border-2 border-dashed border-gray-700 rounded-lg mb-4 flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg>
        </div>
        <p className="text-sm">Select an element to edit properties.</p>
      </div>
    );
  }

  const isSocial = selectedClip.type === 'social';
  const isText = selectedClip.type === 'text';
  const hasTransform = isSocial || isText;

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Inspector</h2>
          {onSaveTemplate && (
            <button 
                onClick={() => onSaveTemplate(selectedClip)}
                className="text-[10px] bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded font-bold transition-colors"
            >
                SAVE AS TEMPLATE
            </button>
          )}
      </div>

      <div className="flex-grow overflow-y-auto pr-2">
        <div className="mb-6">
            <p className="text-[10px] text-gray-500 mb-2 font-bold uppercase">Basic Info</p>
            <PropertyRow label="Name">
                <TextInput 
                    type="text"
                    value={selectedClip.name}
                    onChange={(e) => onUpdateClip({ name: e.target.value })}
                />
            </PropertyRow>
        </div>

        {hasTransform && (
            <div className="mb-6">
                <p className="text-[10px] text-gray-500 mb-2 font-bold uppercase">Transform</p>
                <div className="grid grid-cols-2 gap-2 mb-2">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-gray-500">X Position (%)</label>
                        <TextInput type="number" value={Math.round(selectedClip.x ?? 50)} onChange={e => onUpdateClip({ x: parseInt(e.target.value) })} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-gray-500">Y Position (%)</label>
                        <TextInput type="number" value={Math.round(selectedClip.y ?? 50)} onChange={e => onUpdateClip({ y: parseInt(e.target.value) })} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-gray-500">Scale</label>
                        <TextInput type="number" step="0.1" value={selectedClip.scale ?? 1} onChange={e => onUpdateClip({ scale: parseFloat(e.target.value) })} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-gray-500">Opacity</label>
                        <TextInput type="number" step="0.1" min="0" max="1" value={selectedClip.opacity ?? 1} onChange={e => onUpdateClip({ opacity: parseFloat(e.target.value) })} />
                    </div>
                </div>
            </div>
        )}

        {isSocial && (
            <div className="mb-6">
                <p className="text-[10px] text-gray-500 mb-2 font-bold uppercase">Social Media Config</p>
                <PropertyRow label="Platform">
                    <SelectInput value={selectedClip.socialPlatform} onChange={e => onUpdateClip({ socialPlatform: e.target.value as SocialPlatform })}>
                        <option value="twitter">X / Twitter</option>
                        <option value="instagram">Instagram</option>
                    </SelectInput>
                </PropertyRow>
                <PropertyRow label="Name">
                    <TextInput value={selectedClip.authorName} onChange={e => onUpdateClip({ authorName: e.target.value })} />
                </PropertyRow>
                <PropertyRow label="Handle">
                    <TextInput value={selectedClip.authorHandle} onChange={e => onUpdateClip({ authorHandle: e.target.value })} />
                </PropertyRow>
                <PropertyRow label="Avatar URL">
                    <TextInput value={selectedClip.authorAvatar} onChange={e => onUpdateClip({ authorAvatar: e.target.value })} />
                </PropertyRow>
                <PropertyRow label="Content">
                    <textarea 
                        className="bg-gray-900 border border-gray-700 text-white text-xs w-full px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded h-20"
                        value={selectedClip.text} 
                        onChange={e => onUpdateClip({ text: e.target.value })} 
                    />
                </PropertyRow>
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-gray-500">Time</label>
                        <TextInput value={selectedClip.timestamp} onChange={e => onUpdateClip({ timestamp: e.target.value })} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-gray-500">Likes</label>
                        <TextInput value={selectedClip.likes} onChange={e => onUpdateClip({ likes: e.target.value })} />
                    </div>
                </div>
            </div>
        )}

        {(isText || selectedClip.type === 'video' || selectedClip.type === 'audio') && (
            <div className="mb-6">
                <p className="text-[10px] text-gray-500 mb-2 font-bold uppercase">Media Properties</p>
                {isText && (
                    <>
                        <PropertyRow label="Size">
                            <TextInput type="number" value={selectedClip.fontSize} onChange={e => onUpdateClip({ fontSize: parseInt(e.target.value) })} />
                        </PropertyRow>
                        <PropertyRow label="Color">
                            <ColorInput value={selectedClip.color} onChange={e => onUpdateClip({ color: e.target.value })} />
                        </PropertyRow>
                    </>
                )}
                {(selectedClip.type === 'video' || selectedClip.type === 'audio') && (
                    <PropertyRow label="Volume">
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={selectedClip.volume ?? 1}
                            onChange={(e) => onUpdateClip({ volume: parseFloat(e.target.value) })}
                            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                    </PropertyRow>
                )}
            </div>
        )}
      </div>
    </div>
  );
};
