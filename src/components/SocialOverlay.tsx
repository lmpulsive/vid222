
import React from 'react';
import { TimelineClip } from '../types';

export const SocialOverlay: React.FC<{ clip: TimelineClip }> = ({ clip }) => {
  const {
    authorName = 'User Name',
    authorHandle = '@handle',
    authorAvatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    text = 'This is a sample comment response.',
    socialPlatform = 'twitter',
    timestamp = '2h',
    likes = '1.2k'
  } = clip;

  if (socialPlatform === 'twitter') {
    return (
      <div className="bg-black text-white p-4 rounded-xl border border-gray-800 shadow-2xl flex flex-col gap-3 min-w-[300px] max-w-full">
        <div className="flex items-center gap-3">
          <img src={authorAvatar} alt="avatar" className="w-10 h-10 rounded-full bg-gray-700" />
          <div className="flex flex-col">
            <span className="font-bold text-sm leading-tight">{authorName}</span>
            <span className="text-gray-500 text-xs">{authorHandle} • {timestamp}</span>
          </div>
          <div className="ml-auto">
             <svg viewBox="0 0 24 24" className="w-5 h-5 text-gray-400" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
          </div>
        </div>
        <p className="text-sm leading-normal whitespace-pre-wrap">{text}</p>
        <div className="flex items-center gap-6 text-gray-500 text-xs mt-1">
          <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>{likes}</span>
          <span>Reply</span>
          <span>Share</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-black p-3 rounded-lg shadow-lg flex gap-3 max-w-sm">
      <img src={authorAvatar} className="w-8 h-8 rounded-full" />
      <div>
        <div className="flex gap-2 text-xs mb-1">
          <span className="font-bold">{authorName}</span>
          <span className="text-gray-500">{timestamp}</span>
        </div>
        <p className="text-sm">{text}</p>
      </div>
    </div>
  );
};
