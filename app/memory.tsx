import { router, useLocalSearchParams } from 'expo-router';
import { Brain, Eye, RotateCcw } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { useActiveClock } from '../src/active-clock';
import { AnswerPad } from '../src/answer-pad';
import { type Question } from '../src/answers';
import { isAvailable, lessonById, lessons } from '../src/curriculum';
import { randomSeed } from '../src/foundation-questions';
import { memoryExercise, memoryMatch } from '../src/memory-model';
import { usePreview } from '../src/preview-state';
import { type Attempt, uniqueId } from '../src/progress-model';
import { QuestionInput } from '../src/question-ui';
import { space } from '../src/theme';
import { Button, Copy, DetailHeader, Meter, Options, PageTitle, Panel, Row, Screen, Section } from '../src/ui';

const exercises = lessons.filter((lesson) => lesson.worldId === 'M');
const options = (values: number[], suffix: string) => values.map((value) => ({ value, label: `${value}${suffix}` }));
type Stage = 'ready' | 'study' | 'distractor' | 'recall' | 'result';

export default function Memory() {
  const params = useLocalSearchParams<{ lesson?: string; id?: string }>();
  const { completed } = usePreview();
  const requested = params.lesson ?? params.id;
  const selected = requested && exercises.find((exercise) => exercise.id === requested);
  if (selected && isAvailable(selected, completed)) return <MemoryRound lessonId={selected.id} fromLesson={!!params.lesson} />;
  return <Screen detail header={<DetailHeader title="Train" />}>
    <PageTitle title="Memory lab" description="Recall digits, hold intermediate answers, and track your results for each exercise." />
    <Section title="Exercises">
      {exercises.map((exercise) => {
        const available = isAvailable(exercise, completed);
        const requires = exercise.prerequisites.find((id) => !completed.includes(id));
        return <Row key={exercise.id} icon={Brain} title={exercise.title} detail={available ? exercise.explanation : `Requires ${requires ? lessonById.get(requires)?.title : 'an earlier lesson'}`}
          onPress={() => router.push(available ? { pathname: '/memory', params: { id: exercise.id } }
            : { pathname: '/lesson/[id]', params: { id: exercise.id } })} />;
      })}
    </Section>
  </Screen>;
}

function MemoryRound({ lessonId, fromLesson }: { lessonId: string; fromLesson: boolean }) {
  const lesson = lessonById.get(lessonId)!;
  const { recordResult, completeLesson, lessonDrafts } = usePreview();
  const [stage, setStage] = useState<Stage>('ready');
  const [seed, setSeed] = useState(randomSeed);
  const [span, setSpan] = useState(3);
  const [seconds, setSeconds] = useState(2);
  const [frame, setFrame] = useState(0);
  const [input, setInput] = useState('');
  const [resultId, setResultId] = useState('');
  const [interrupted, setInterrupted] = useState(false);
  const recorded = useRef(false);
  const clock = useActiveClock();
  const exercise = memoryExercise(lessonId, seed, span);
  const adjustable = ['M01', 'M02', 'M03', 'M06', 'M07'].includes(lessonId);
  const recallQuestion: Question = { prompt: exercise.prompt, answer: exercise.answer, form: exercise.form === 'tuple' ? 'tuple' : 'integer',
    explanation: `The expected recall is ${exercise.answer}.` };
  const details = memoryMatch(exercise, input);

  function reset(interruption = false) {
    recorded.current = false;
    setInterrupted(interruption);
    setSeed(randomSeed());
    setFrame(0);
    setInput('');
    setStage('ready');
  }

  useEffect(() => {
    if (stage === 'ready' || stage === 'result') return;
    const onHide = () => reset(true);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'background') onHide(); });
    const onVisibility = () => { if (document.hidden) onHide(); };
    if (Platform.OS === 'web') document.addEventListener('visibilitychange', onVisibility);
    return () => {
      subscription.remove();
      if (Platform.OS === 'web') document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== 'study' && stage !== 'distractor') return;
    const timer = setTimeout(() => {
      if (stage === 'study' && frame + 1 < exercise.frames.length) setFrame(frame + 1);
      else if (stage === 'study' && exercise.distractor) setStage('distractor');
      else { clock.reset(); setStage('recall'); }
    }, stage === 'distractor' ? 5000 : seconds * 1000);
    return () => clearTimeout(timer);
  }, [stage, frame, seconds, exercise.frames.length, exercise.distractor]);

  function submit(response: string) {
    if (recorded.current) return;
    recorded.current = true;
    clock.stop();
    const match = memoryMatch(exercise, response);
    const id = uniqueId();
    const attempt: Attempt = {
      question: { ...recallQuestion, explanation: `The displayed sequence was ${exercise.frames.join(' · ')}.` }, response,
      outcome: match.correct ? 'correct' : 'incorrect', elapsedMs: clock.read(), generatorVersion: lesson.version,
    };
    recordResult({
      mode: 'Memory lab', id, correct: match.correct ? 1 : 0, total: 1, elapsedMs: attempt.elapsedMs, attempts: [attempt],
      memory: { durationMs: seconds * 1000, span: exercise.frames.length, matching: match.matching, positions: match.positions, exercise: lessonId },
    });
    if (match.correct && fromLesson) completeLesson(lessonId, lessonDrafts[lessonId] ?? { version: lesson.version, step: 3, runId: id });
    setInput(response);
    setResultId(id);
    setStage('result');
  }
  return <Screen key={stage} detail header={<DetailHeader title="Memory lab" />}>
    {stage === 'ready' && <>
      <PageTitle title={lesson.title} description={exercise.instructions} />
      {interrupted && <Copy tone="muted" accessibilityLiveRegion="polite">The previous round ended when you left the app. Start a fresh sequence when ready.</Copy>}
      <Panel>
        {adjustable && <View style={{ gap: space.sm }}>
          <Copy variant="label">{lessonId === 'M06' ? 'Digits to memorize' : 'Sequence length'}</Copy>
          <Options choices={options(lessonId === 'M07' ? [4, 6, 8] : [3, 4, 5, 6], '')} selected={lessonId === 'M07' && span === 3 ? 4 : span} onSelect={setSpan} />
        </View>}
        <Copy variant="label">Time per card</Copy>
        <Options choices={options([1, 2, 3, 5], ' s')} selected={seconds} onSelect={setSeconds} />
      </Panel>
      <Button icon={Eye} arrow onPress={() => { if (lessonId === 'M07' && span === 3) setSpan(4); setStage('study'); }}>Show sequence</Button>
    </>}
    {stage === 'study' && <>
      <Copy variant="headline" accessibilityRole="header">Watch the sequence</Copy>
      <Meter value={frame + 1} total={exercise.frames.length} label="Sequence cards" />
      <Panel elevated style={{ alignItems: 'center' }}>
        <Copy variant="label" tone="muted">Card {frame + 1} of {exercise.frames.length}</Copy>
        <Copy variant="display" accessibilityLiveRegion="polite">{exercise.frames[frame]}</Copy>
      </Panel>
    </>}
    {stage === 'distractor' && <Panel>
      <Copy variant="headline">Hold both answers</Copy>
      <Copy>{exercise.distractor}</Copy>
      <Copy tone="muted">Work it out silently. Recall opens in five seconds.</Copy>
    </Panel>}
    {stage === 'recall' && <>
      <Copy variant="headline" accessibilityRole="header">Recall</Copy>
      <Copy>{exercise.prompt}</Copy>
      {exercise.form === 'digits' ? <AnswerPad value={input} onChange={setInput} onSubmit={() => submit(input)} minLength={exercise.answer.length} maxLength={exercise.answer.length} /> :
        <QuestionInput question={recallQuestion} onAnswer={submit} />}
    </>}
    {stage === 'result' && <>
      <Panel elevated>
        <Copy variant="headline" accessibilityRole="header">{details.correct ? 'Round complete' : 'Review your recall'}</Copy>
        <Copy variant="title">Expected · {exercise.answer}</Copy>
        <Copy>Your answer · {input}</Copy>
        <Copy tone="muted">Displayed · {exercise.frames.join(' · ')}</Copy>
        {exercise.distractorSolution && <Copy tone="muted">Counting task · {exercise.distractorSolution}</Copy>}
      </Panel>
      {fromLesson && details.correct && <Button arrow onPress={() => router.dismissTo('/learn')}>Back to learning path</Button>}
      <Button icon={RotateCcw} secondary={fromLesson && details.correct} onPress={() => reset()}>Try a new sequence</Button>
      <Button secondary onPress={() => router.push({ pathname: '/result/[id]', params: { id: resultId } })}>View results</Button>
    </>}
  </Screen>;
}
