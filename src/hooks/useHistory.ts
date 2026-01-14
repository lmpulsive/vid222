
import { useState, useCallback } from 'react';

export const useHistory = <T>(initialState: T) => {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isContinuousAction, setIsContinuousAction] = useState(false);

  const state = history[currentIndex];

  const setState = useCallback((action: T | ((prevState: T) => T), continuous = false) => {
    const newState = typeof action === 'function'
      ? (action as (prevState: T) => T)(state)
      : action;
    
    // Don't add to history if state is unchanged
    if (JSON.stringify(newState) === JSON.stringify(state)) {
        return;
    }

    if (continuous) {
      if (isContinuousAction) {
        // Already in a continuous action, so update the current entry.
        const newHistory = [...history];
        newHistory[currentIndex] = newState;
        setHistory(newHistory);
      } else {
        // Starting a new continuous action. Create a new entry.
        const newHistory = history.slice(0, currentIndex + 1);
        newHistory.push(newState);
        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);
        setIsContinuousAction(true);
      }
    } else {
      // Not a continuous action.
      const newHistory = history.slice(0, currentIndex + 1);
      newHistory.push(newState);
      setHistory(newHistory);
      setCurrentIndex(newHistory.length - 1);
      setIsContinuousAction(false); // Reset flag
    }
  }, [currentIndex, history, state, isContinuousAction]);

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsContinuousAction(false);
    }
  }, [currentIndex]);

  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsContinuousAction(false);
    }
  }, [currentIndex, history.length]);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  return { state, setState, undo, redo, canUndo, canRedo };
};
