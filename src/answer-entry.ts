import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';

type AnswerEntry = 'choice' | 'manual';

const storageKey = 'axiom.answer-entry.v1';
const listeners = new Set<() => void>();
let current: AnswerEntry = 'choice';
let selected = false;
let read: Promise<void> | undefined;
let writes = Promise.resolve();

function publish(mode: AnswerEntry) {
  if (current === mode) return;
  current = mode;
  for (const listener of listeners) listener();
}

function setAnswerEntry(mode: AnswerEntry) {
  selected = true;
  publish(mode);
  writes = writes.then(() => AsyncStorage.setItem(storageKey, mode)).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

const getSnapshot = () => current;
const getServerSnapshot = () => 'choice' as const;

export function useAnswerEntry(enabled: boolean) {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    if (!enabled) return;
    read ??= AsyncStorage.getItem(storageKey).then((stored) => {
      if (!selected && (stored === 'manual' || stored === 'choice')) publish(stored);
    }).catch(() => {});
  }, [enabled]);
  return [mode, setAnswerEntry] as const;
}
