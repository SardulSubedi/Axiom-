import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

export function useActiveClock() {
  const accumulated = useRef(0);
  const started = useRef<number | null>(null);
  const active = useRef(true);
  const running = useRef(false);
  function pause() {
    if (started.current !== null) accumulated.current += performance.now() - started.current;
    started.current = null;
  }
  function start() {
    if (active.current && started.current === null) started.current = performance.now();
  }
  useEffect(() => {
    const onActive = (visible: boolean) => {
      active.current = visible;
      if (!visible) pause();
      else if (running.current) start();
    };
    const subscription = AppState.addEventListener('change', (state) => onActive(state === 'active'));
    const onVisibility = () => onActive(!document.hidden);
    if (Platform.OS === 'web') document.addEventListener('visibilitychange', onVisibility);
    return () => {
      subscription.remove();
      if (Platform.OS === 'web') document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  return {
    read: () => Math.round(accumulated.current + (started.current === null ? 0 : performance.now() - started.current)),
    reset() { accumulated.current = 0; started.current = null; running.current = true; start(); },
    stop() { running.current = false; pause(); },
  };
}
