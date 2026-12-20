import React from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { lang } = useApp();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full bg-[#06184B] border border-[#F7C948]/60 px-3.5 py-2 text-xs font-semibold text-[#F7C948] shadow-xl backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {lang === 'en'
          ? 'Offline — Viewing saved content'
          : 'Huna mtandao — Unaona data iliyohifadhiwa'}
      </span>
    </div>
  );
};
