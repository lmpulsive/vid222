
import React from 'react';

export const AudioTrackIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.07 1.918l-7.5 4.286a2.25 2.25 0 01-2.36 0l-7.5-4.286A2.25 2.25 0 013 16.553V12.8a2.25 2.25 0 011.07-1.918l7.5-4.286a2.25 2.25 0 012.36 0L19.5 7.7a2.25 2.25 0 011.07 1.918z" />
    </svg>
);
