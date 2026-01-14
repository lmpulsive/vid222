
import React from 'react';

export const FitToViewIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8V3h5m13 5V3h-5M3 16v5h5m13-5v5h-5" />
    </svg>
);
