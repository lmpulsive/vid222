
import React from 'react';
import { ProjectSettings, AspectRatio } from '../../types';

interface ProjectSettingsPanelProps {
  settings: ProjectSettings;
  onUpdate: (settings: Partial<ProjectSettings>) => void;
  onExport: () => void;
}

export const ProjectSettingsPanel: React.FC<ProjectSettingsPanelProps> = ({ settings, onUpdate, onExport }) => {
  const aspectRatios: { label: string; value: AspectRatio; desc: string }[] = [
    { label: '16:9', value: '16:9', desc: 'YouTube, Cinematic' },
    { label: '9:16', value: '9:16', desc: 'Shorts, TikTok, Reels' },
    { label: '1:1', value: '1:1', desc: 'Instagram Square' },
    { label: '4:5', value: '4:5', desc: 'Instagram Portrait' },
  ];

  return (
    <div className="h-full flex flex-col gap-6">
      <div>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Composition</h2>
        <div className="grid grid-cols-2 gap-2">
          {aspectRatios.map((ar) => (
            <button
              key={ar.value}
              onClick={() => onUpdate({ aspectRatio: ar.value })}
              className={`p-3 border rounded-lg text-left transition-all ${
                settings.aspectRatio === ar.value
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
              }`}
            >
              <div className="font-bold text-sm">{ar.label}</div>
              <div className="text-[10px] text-gray-500">{ar.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Export Config</h2>
        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Target Resolution</label>
            <select
              value={settings.resolution}
              onChange={(e) => onUpdate({ resolution: e.target.value as any })}
              className="bg-gray-900 border border-gray-700 text-white text-xs w-full px-2 py-2 rounded focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="720p">720p (HD)</option>
              <option value="1080p">1080p (Full HD)</option>
              <option value="4k">4K (Ultra HD)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Frame Rate (FPS)</label>
            <select
              value={settings.fps}
              onChange={(e) => onUpdate({ fps: parseInt(e.target.value) as any })}
              className="bg-gray-900 border border-gray-700 text-white text-xs w-full px-2 py-2 rounded focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value={24}>24 FPS</option>
              <option value={30}>30 FPS</option>
              <option value={60}>60 FPS</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">File Format</label>
            <select
              value={settings.format}
              onChange={(e) => onUpdate({ format: e.target.value as any })}
              className="bg-gray-900 border border-gray-700 text-white text-xs w-full px-2 py-2 rounded focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="mp4">MP4 (H.264)</option>
              <option value="webm">WebM (VP9)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-gray-800">
        <button
          onClick={onExport}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          RENDER PROJECT
        </button>
        <p className="text-[10px] text-gray-500 mt-2 text-center">
          Estimated size for {settings.resolution}: ~45 MB
        </p>
      </div>
    </div>
  );
};
