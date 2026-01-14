import React from 'react';
import { TimelineClip } from '../types';

interface InspectorProps {
  selectedClip: TimelineClip | null;
  onUpdateClip: (props: Partial<TimelineClip>) => void;
}

const PropertyRow: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
    <div className="grid grid-cols-3 items-center gap-4 mb-3">
        <label className="text-sm text-gray-400 col-span-1">{label}</label>
        <div className="col-span-2">
            {children}
        </div>
    </div>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input
        {...props}
        className="bg-gray-900 border border-gray-700 text-white text-sm w-full px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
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
            className="w-full h-full border border-gray-600 pointer-events-none"
            style={{ backgroundColor: props.value as string }}
        />
    </div>
);

const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select
        {...props}
        className="bg-gray-900 border border-gray-700 text-white text-sm w-full px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none"
    />
);

export const Inspector: React.FC<InspectorProps> = ({ selectedClip, onUpdateClip }) => {
  if (!selectedClip) {
    return (
      <div className="text-gray-500 h-full flex items-center justify-center text-center">
        <p>Select a clip on the timeline to edit its properties.</p>
      </div>
    );
  }

  const isTextClip = selectedClip.type === 'text';
  const hasAudio = selectedClip.type === 'video' || selectedClip.type === 'audio';

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-300 mb-4 truncate">
        Editing: <span className="text-blue-400">{selectedClip.name}</span>
      </h2>
      <div className="flex-grow overflow-y-auto pr-2">
        <PropertyRow label="Name">
            <TextInput 
                type="text"
                value={selectedClip.name}
                onChange={(e) => onUpdateClip({ name: e.target.value })}
            />
        </PropertyRow>
        
        {hasAudio && (
            <PropertyRow label="Volume">
                <div className="flex items-center gap-2">
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={selectedClip.volume ?? 1}
                        onChange={(e) => onUpdateClip({ volume: parseFloat(e.target.value) })}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-sm text-gray-400 font-mono w-16 text-center bg-gray-900 border border-gray-700 py-1">
                        {Math.round((selectedClip.volume ?? 1) * 100)}%
                    </span>
                </div>
            </PropertyRow>
        )}

        {isTextClip && (
            <>
                <PropertyRow label="Text">
                    <TextInput 
                        type="text"
                        value={selectedClip.text || ''}
                        onChange={(e) => onUpdateClip({ text: e.target.value })}
                    />
                </PropertyRow>
                <PropertyRow label="Font Size">
                    <TextInput 
                        type="number"
                        min="8"
                        max="200"
                        value={selectedClip.fontSize || 48}
                        onChange={(e) => onUpdateClip({ fontSize: parseInt(e.target.value, 10) })}
                    />
                </PropertyRow>
                <PropertyRow label="Text Color">
                    <ColorInput 
                        value={selectedClip.color || '#FFFFFF'}
                        onChange={(e) => onUpdateClip({ color: e.target.value })}
                    />
                </PropertyRow>
                 <PropertyRow label="Background">
                    <ColorInput 
                        value={selectedClip.backgroundColor || '#000000'}
                        onChange={(e) => onUpdateClip({ backgroundColor: e.target.value })}
                    />
                </PropertyRow>
                <PropertyRow label="Alignment">
                    <SelectInput
                        value={selectedClip.textAlign || 'center'}
                        onChange={(e) => onUpdateClip({ textAlign: e.target.value as 'left' | 'center' | 'right' })}
                    >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                    </SelectInput>
                </PropertyRow>
            </>
        )}
      </div>
    </div>
  );
};