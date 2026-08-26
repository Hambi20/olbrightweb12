import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Loader2, AlertCircle } from 'lucide-react';

export const NetworkStatusIndicator: React.FC = () => {
  const [status, setStatus] = useState<'ONLINE' | 'OFFLINE' | 'SYNCING'>('ONLINE');

  useEffect(() => {
    const handleOnline = () => setStatus('ONLINE');
    const handleOffline = () => setStatus('OFFLINE');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (status === 'ONLINE') return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-lg ${
      status === 'OFFLINE' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
    }`}>
      {status === 'OFFLINE' ? <WifiOff className="h-4 w-4" /> : <Loader2 className="h-4 w-4 animate-spin" />}
      {status === 'OFFLINE' ? "You're offline. Some information may be temporarily unavailable." : "Syncing..."}
    </div>
  );
};
