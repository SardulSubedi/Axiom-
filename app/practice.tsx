import { router, useLocalSearchParams } from 'expo-router';
import { Clock3, Lightbulb } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { useActiveClock } from '../src/active-clock';
import { dayKey } from '../src/activity';
import { AnswerFeedback } from '../src/answer-feedback';
import { isCorrect } from '../src/answers';
import { worldName } from '../src/curriculum';
import { randomSeed } from '../src/foundation-questions';
import { usePreview } from '../src/preview-state';
import { type Attempt, type SessionDraft, uniqueId } from '../src/progress-model';
import { QuestionInput, QuestionPrompt } from '../src/question-ui';
import { configureSession, dailySeed, remainingSeconds, type SessionConfig, sessionItems } from '../src/session-config';
import { space, useTheme } from '../src/theme';
import { Button, Copy, DetailHeader, Meter, Panel, Screen } from '../src/ui';
import { getPlacementUnit } from '../src/unit-placement';

export default function Practice() {
  const params = useLocalSearchParams();
  const progress = usePreview();
  const [config] = useState(() => configureSession(params, dayKey(progress.today), progress.completed));
  const signature = JSON.stringify(config);
  const resumable = !config.duration && progress.practiceDraft?.configuration === signature;
  const [draft, setDraft] = useState<SessionDraft>(() => resumable && progress.practiceDraft ? progress.practiceDraft : ({
    configuration: signature, id: uniqueId(), seed: config.mode === 'Daily challenge' && config.benchmark ? dailySeed(config.benchmark) : randomSeed(),
    attempts: [], elapsedMs: 0,
  }));
  const placement = config.mode === 'Placement';
  const placementUnit = placement ? getPlacementUnit(config.benchmark) : undefined;
  const [started, setStarted] = useState(!placement && !config.duration && !resumable);
  const header = <DetailHeader title={placement ? 'Placement test' : config.mode} />;
  if (placement && !started) return <Screen detail header={header}>
    <Panel elevated>
      <Copy variant="headline" accessibilityRole="header">
        {placementUnit ? worldName(placementUnit.unit) : 'Placement unavailable'}
      </Copy>
      {config.count > 0 ? <>
        <Copy tone="muted">
          Answer all {config.count} questions correctly to test out of the remaining lessons in this unit.
          You’ll see your results at the end.
        </Copy>
        {resumable && <Copy variant="label" tone="muted">{draft.attempts.length} of {config.count} answers saved.</Copy>}
        <Button arrow onPress={() => setStarted(true)}>{resumable ? 'Resume placement test' : 'Start placement test'}</Button>
      </> : <>
        <Copy tone="muted">Check the learning path to see available placement tests.</Copy>
        <Button arrow onPress={() => router.dismissTo('/learn')}>Back to learning path</Button>
      </>}
    </Panel>
  </Screen>;
  if (!started) return <Screen detail header={header}>
    <Panel elevated>
      <Copy variant="headline" accessibilityRole="header">{resumable ? 'Resume your session' : config.mode}</Copy>
      <Copy tone="muted">{resumable ? `${draft.attempts.length} answers saved.` :
        `${config.duration} seconds of ${config.operation.toLowerCase()} · ${config.level.toLowerCase()} arithmetic. Each correct answer earns one point.`}</Copy>
      {config.mode === 'Daily challenge' && <Copy tone="muted">Leaving the app ends this attempt. A record requires a complete run.</Copy>}
      <Button arrow onPress={() => setStarted(true)}>{resumable ? 'Resume session' : 'Begin timed session'}</Button>
      {resumable && <Button secondary onPress={() => {
        setDraft({ ...draft, id: uniqueId(), seed: randomSeed(), attempts: [], elapsedMs: 0 });
        setStarted(true);
      }}>Start a new set</Button>}
    </Panel>
  </Screen>;
  return <RunningSession config={config} draft={draft} />;
}

function RunningSession({ config, draft }: { config: SessionConfig; draft: SessionDraft }) {
  const { savePractice, recordResult, showTimer } = usePreview();
  const { colors } = useTheme();
  const [items] = useState(() => sessionItems(config, draft.seed));
  const [index, setIndex] = useState(draft.attempts.length);
  const [feedback, setFeedback] = useState<Attempt | null>(null);
  const [hint, setHint] = useState(false);
  const [remaining, setRemaining] = useState(config.duration);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [completed, setCompleted] = useState(false);
  const attempts = useRef(draft.attempts);
  const finished = useRef(false);
  const answering = useRef(false);
  const clock = useActiveClock();
  const sessionClock = useActiveClock();
  const item = items[index];
  const placement = config.mode === 'Placement';
  const title = placement ? 'Placement test' : config.mode;
  const header = <DetailHeader title={title} onBack={() => {
    if (config.duration && !finished.current && items.length) setConfirmEnd(true);
    else if (router.canGoBack()) router.back();
    else router.replace('/train');
  }} />;

  function finish(interrupted: boolean) {
    if (finished.current) return;
    finished.current = true;
    sessionClock.stop();
    recordResult({
      id: draft.id, mode: config.mode, total: attempts.current.length, attempts: attempts.current,
      correct: attempts.current.filter((attempt) => attempt.outcome === 'correct').length,
      elapsedMs: config.duration ? Math.min(sessionClock.read(), config.duration * 1000) : attempts.current.reduce((ms, attempt) => ms + attempt.elapsedMs, 0),
      benchmark: config.benchmark, interrupted,
    }, attempts.current.some((attempt) => attempt.outcome !== 'skipped'));
    setCompleted(true);
  }

  useEffect(() => {
    const allowed = items.length > 0;
    if (!allowed) return;
    sessionClock.reset();
    clock.reset();
    if (attempts.current.length >= items.length) { finish(false); return; }
    if (config.duration === 0) {
      if (draft.attempts.length === 0) savePractice(draft);
      return;
    }
    const handle = setInterval(() => {
      const seconds = remainingSeconds(config.duration, sessionClock.read());
      setRemaining(seconds);
      if (seconds === 0) finish(false);
    }, 125);
    const leave = () => { if (config.mode === 'Daily challenge') finish(true); };
    const subscription = AppState.addEventListener('change', (state) => { if (state !== 'active') leave(); });
    const onVisibility = () => { if (document.hidden) leave(); };
    if (Platform.OS === 'web') document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(handle);
      subscription.remove();
      if (Platform.OS === 'web') document.removeEventListener('visibilitychange', onVisibility);
    };
    // The configuration, seed and clocks are fixed for this session.
  }, []);

  function next() {
    if (finished.current) return;
    if (attempts.current.length >= items.length) { finish(false); return; }
    setFeedback(null);
    setHint(false);
    setIndex(attempts.current.length);
    clock.reset();
    answering.current = false;
  }

  function submit(response: string, skipped = false) {
    if (!item || index !== attempts.current.length || finished.current || answering.current || (!skipped && !response.trim())) return;
    if (config.duration && remainingSeconds(config.duration, sessionClock.read()) === 0) { finish(false); return; }
    answering.current = true;
    clock.stop();
    const outcome = skipped ? 'skipped' : isCorrect(item.question, response) ? 'correct' : 'incorrect';
    const attempt: Attempt = {
      question: item.question, response, outcome, elapsedMs: clock.read(), skillId: item.skillId, level: item.level,
      assisted: hint, generatorVersion: 1, phase: 'independent',
    };
    attempts.current = [...attempts.current, attempt];
    if (!config.duration) savePractice({
      ...draft, attempts: attempts.current, elapsedMs: draft.elapsedMs + sessionClock.read(),
    });
    if (config.delayed || skipped) next();
    else setFeedback(attempt);
  }

  if (completed) return <Screen detail header={<DetailHeader title={title} />}>
    <Panel elevated>
      <Copy variant="headline" accessibilityRole="header">{placement ? 'Placement test complete' : 'Session complete'}</Copy>
      <Copy variant="title">{attempts.current.filter((attempt) => attempt.outcome === 'correct').length} of {attempts.current.length} correct</Copy>
      <Button arrow onPress={() => router.replace({ pathname: '/result/[id]', params: { id: draft.id } })}>
        {placement ? 'See placement results' : 'See results'}
      </Button>
    </Panel>
    {!placement && <Button secondary onPress={() => router.dismissTo('/progress')}>View progress</Button>}
  </Screen>;
  if (!item) return <Screen detail header={header}>
    <Panel><Copy variant="section">No questions in this set</Copy><Copy tone="muted">Visit Train to find a session or complete another lesson to unlock more skills.</Copy></Panel>
    <Button arrow onPress={() => router.dismissTo('/train')}>Back to Train</Button>
  </Screen>;

  return <Screen key={index} detail header={header}>
    <View style={{ gap: space.sm }}>
      {!config.duration && <Meter value={index + 1} total={items.length} label="Practice questions" />}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm }}>
        <Copy variant="label" tone="muted" style={{ flexShrink: 1 }}>
          {config.duration ? `Question ${index + 1}` : `Question ${index + 1} of ${items.length}`}
          {item.level === 'Lesson' ? '' : ` · ${config.operation} · ${config.level}`}
        </Copy>
        {config.duration > 0 && showTimer && <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
          <Clock3 size={16} color={colors.secondary} /><Copy variant="label" accessibilityLabel={`${remaining} seconds remaining`}>{remaining}s</Copy>
        </View>}
      </View>
    </View>
    {confirmEnd ? <Panel>
      <Copy variant="title">End this timed session?</Copy>
      <Button onPress={() => finish(true)}>End session</Button>
      <Button secondary onPress={() => setConfirmEnd(false)}>Keep going</Button>
    </Panel> : <>
      <QuestionPrompt question={item.question} />
      <AnswerFeedback attempt={feedback}
        nextLabel={attempts.current.length >= items.length ? 'Finish session' : 'Next question'} onNext={next} />
      {!feedback && <>
          {hint && <Copy tone="muted" accessibilityLiveRegion="polite">{item.question.hint}</Copy>}
          <QuestionInput question={item.question} onAnswer={submit}
            allowMultipleChoice={placement || (!config.duration && !config.benchmark)} />
          {config.hints && !hint && item.question.hint && <Button secondary icon={Lightbulb} onPress={() => setHint(true)}>Show hint</Button>}
          {config.skips && <Button secondary onPress={() => submit('', true)}>Skip question</Button>}
        </>}
    </>}
  </Screen>;
}
