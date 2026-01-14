
import React from 'react';

export const TextIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H4.5A2.25 2.25 0 002.25 6v1.5M16.5 3.75h3A2.25 2.25 0 0121.75 6v1.5m0 9V18A2.25 2.25 0 0119.5 20.25h-3m-9 0H4.5A2.25 2.25 0 012.25 18v-1.5M15 12h-6M12 7.5v9" />
    </svg>
);
