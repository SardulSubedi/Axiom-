import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { dayKey } from './activity';
import type { LessonId } from './curriculum';
import { applyLessonCompletion, applyResult, decodeProgress, initialProgress, type LessonDraft, type PracticeResult, type Progress, type SessionDraft } from './progress-model';
import { readProgress, writeProgress } from './progress-storage';
import { radius, size, space, useTheme } from './theme';
import { Button, Copy } from './ui';

type TrainingState = Progress & {
  today: Date;
  completeLesson: (id: LessonId, draft: LessonDraft) => void;
  saveLesson: (id: LessonId, draft: LessonDraft) => void;
  savePractice: (draft: SessionDraft) => void;
  recordResult: (result: PracticeResult, trained?: boolean) => void;
  setGoal: (goal: number) => void;
  setEmphasis: (emphasis: Progress['emphasis']) => void;
  setShowTimer: (showTimer: boolean) => void;
  replaceProgress: (value: Progress) => Promise<void>;
  backup: () => string;
};

const TrainingContext = createContext<TrainingState | null>(null);

export function PreviewProvider({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [today, setToday] = useState(() => new Date());
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [retry, setRetry] = useState(0);
  const writes = useRef(Promise.resolve());
  const snapshot = useRef<Progress | null>(null);

  useEffect(() => {
    let mounted = true;
    readProgress().then((value) => {
      if (!mounted) return;
      const loaded = value ? decodeProgress(value) : initialProgress;
      snapshot.current = loaded;
      setProgress(loaded);
      setLoadError(false);
    }).catch(() => { if (mounted) setLoadError(true); });
    return () => { mounted = false; };
  }, [retry]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const now = new Date();
      setToday(now);
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refresh, nextDay.getTime() - now.getTime() + 50);
    }
    refresh();
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') refresh(); });
    return () => { clearTimeout(timer); subscription.remove(); };
  }, []);

  function persist(value: Progress) {
    const nextWrite = writes.current.then(() => writeProgress(JSON.stringify(value)));
    writes.current = nextWrite.then(() => setSaveError(false), () => setSaveError(true));
    return nextWrite;
  }

  function update(transform: (previous: Progress) => Progress) {
    const previous = snapshot.current;
    if (!previous) return;
    const value = transform(previous);
    if (value === previous) return;
    snapshot.current = value;
    setProgress(value);
    void persist(value).catch(() => {});
  }

  const completeLesson = (id: LessonId, draft: LessonDraft) =>
    update((previous) => applyLessonCompletion(previous, id, draft, new Date()));

  if (!progress) {
    return (
      <SafeAreaView style={[loading.shell, { backgroundColor: colors.canvas }]}>
        {loadError ? <View style={loading.content}>
          <Copy variant="section">Training history couldn’t load</Copy>
          <Copy tone="muted">Your saved data is still on this device.</Copy>
          <Button onPress={() => { setLoadError(false); setRetry((value) => value + 1); }}>Try loading again</Button>
        </View> : <View accessible accessibilityLabel="Loading training history" style={loading.content}>
          <View style={[loading.brand, { backgroundColor: colors.surface }]} />
          <View style={[loading.hero, { backgroundColor: colors.surface }]} />
          <View style={[loading.row, { backgroundColor: colors.surface }]} />
          <View style={[loading.row, { backgroundColor: colors.surface }]} />
        </View>}
      </SafeAreaView>
    );
  }

  return (
    <TrainingContext.Provider value={{
      ...progress, today, completeLesson,
      saveLesson: (id, draft) => update((previous) => ({ ...previous, lessonDrafts: { ...previous.lessonDrafts, [id]: draft } })),
      savePractice: (practiceDraft) => update((previous) => ({ ...previous, practiceDraft })),
      recordResult: (result, trained = true) => update((previous) => applyResult(previous, result, new Date(), trained)),
      setGoal: (goal) => update((previous) => ({ ...previous, goal })),
      setEmphasis: (emphasis) => update((previous) => ({ ...previous, emphasis })),
      setShowTimer: (showTimer) => update((previous) => ({ ...previous, showTimer })),
      async replaceProgress(value) {
        await persist(value);
        snapshot.current = value;
        setProgress(value);
      },
      backup: () => JSON.stringify(snapshot.current),
    }}>
      {saveError && <SafeAreaView edges={['top']} style={{ backgroundColor: colors.errorFill, paddingHorizontal: space.md }}>
        <Copy accessibilityLiveRegion="polite">Changes couldn’t be saved.</Copy>
        <Button secondary onPress={() => { if (snapshot.current) void persist(snapshot.current).catch(() => {}); }}>Retry saving</Button>
      </SafeAreaView>}
      {children}
    </TrainingContext.Provider>
  );
}

export function usePreview() {
  const progress = useContext(TrainingContext);
  if (!progress) throw new Error('Training provider is missing');
  return progress;
}

const loading = StyleSheet.create({
  shell: { flex: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: size.frame, padding: space.md, gap: space.lg },
  brand: { width: 112, height: 32, borderRadius: radius.small },
  hero: { height: 224, borderRadius: radius.panel },
  row: { height: size.touch, borderRadius: radius.control },
});
