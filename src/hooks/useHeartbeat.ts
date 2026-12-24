import { useCallback, useEffect, useRef } from 'react';
import { type ConnectionWatch, isDead } from './heartbeatModel';

const CHECK_MS = 2000;

// Watches the connection while the app is visible and calls onDead (stable)
// when it is dead (heartbeatModel). Returns the function to call for every
// message from the server.
export const useHeartbeat = (phase: ConnectionWatch['phase'], onDead: () => void) => {
  const watchRef = useRef<ConnectionWatch>({ phase, heartbeats: false, lastSeen: Date.now() });

  useEffect(() => {
    const restart = () => {
      watchRef.current = { phase, heartbeats: false, lastSeen: Date.now() };
    };
    restart();
    const check = () => {
      // In the background the browser holds back timers and messages alike
      if (document.visibilityState !== 'visible' || !isDead(watchRef.current, Date.now())) return;
      restart();
      onDead();
    };
    const timer = setInterval(check, CHECK_MS);
    // Back in the app: right away, not at the next check
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [phase, onDead]);

  return useCallback((heartbeat: boolean) => {
    watchRef.current.lastSeen = Date.now();
    if (heartbeat) watchRef.current.heartbeats = true;
  }, []);
};
