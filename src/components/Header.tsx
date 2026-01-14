
import React from 'react';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';
import { SplitIcon } from './icons/SplitIcon';

interface HeaderProps {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSplit: () => void;
  canSplit: boolean;
}

export const Header: React.FC<HeaderProps> = ({ undo, redo, canUndo, canRedo, onSplit, canSplit }) => {
  const buttonClass = "disabled:text-gray-600 disabled:cursor-not-allowed text-gray-300 hover:text-white transition-colors bg-gray-800/50 hover:bg-gray-700/70 border border-gray-700 w-9 h-9 flex items-center justify-center";
  
  return (
    <header className="mb-4 flex justify-between items-center">
      <div className="w-1/3"></div> {/* Spacer */}
      <h1 className="text-3xl font-bold text-center text-gray-200 w-1/3">
        Video Composer
      </h1>
      <div className="flex items-center justify-end space-x-4 w-1/3">
        <button onClick={onSplit} disabled={!canSplit} className={buttonClass} aria-label="Split clip at playhead">
          <SplitIcon className="w-5 h-5" />
        </button>
        <button onClick={undo} disabled={!canUndo} className={buttonClass} aria-label="Undo">
          <UndoIcon className="w-5 h-5" />
        </button>
        <button onClick={redo} disabled={!canRedo} className={buttonClass} aria-label="Redo">
          <RedoIcon className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
