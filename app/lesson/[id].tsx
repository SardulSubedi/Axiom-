import { router, useLocalSearchParams } from 'expo-router';
import { Check, Lightbulb } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useActiveClock } from '../../src/active-clock';
import { AnswerFeedback } from '../../src/answer-feedback';
import { isCorrect } from '../../src/answers';
import { getNextLesson, guidedQuestion, independentQuestion, isAvailable, lessonById, type Lesson } from '../../src/curriculum';
import { DotPlot } from '../../src/diagrams';
import { usePreview } from '../../src/preview-state';
import { type Attempt, type LessonDraft, uniqueId } from '../../src/progress-model';
import { QuestionInput, QuestionPrompt } from '../../src/question-ui';
import { makeSkillQuestion, practiceForSkill } from '../../src/skill-questions';
import { seeded } from '../../src/foundation-questions';
import { icon, space, useTheme } from '../../src/theme';
import { Button, Copy, DetailHeader, Meter, PageTitle, Panel, Screen, Section } from '../../src/ui';

const stages = ['Concept', 'Worked example', 'Guided practice', 'Independent check'] as const;
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const progress = usePreview();
  const lesson = id && lessonById.get(id);
  if (!lesson || !isAvailable(lesson, progress.completed)) {
    const missing = lesson ? lesson.prerequisites.filter((item) => !progress.completed.includes(item)) : [];
    return <Screen detail header={<DetailHeader title="Learn" />}>
      <PageTitle title={lesson ? lesson.title : 'Lesson unavailable'}
        description={lesson ? 'Complete these lessons first to unlock this one.' : 'Find an available lesson in the learning path.'} />
      {missing.map((item) => {
        const prerequisite = lessonById.get(item)!;
        return <Button key={item} secondary arrow onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: item } })}>{prerequisite.title}</Button>;
      })}
      <Button secondary onPress={() => router.dismissTo('/learn')}>Back to learning path</Button>
    </Screen>;
  }
  return <LessonFlow key={lesson.id} lesson={lesson} />;
}

function LessonFlow({ lesson }: { lesson: Lesson }) {
  const { colors } = useTheme();
  const { completeLesson, saveLesson, completed, lessonDrafts } = usePreview();
  const [draft, setDraft] = useState<LessonDraft>(() => lessonDrafts[lesson.id]?.version === lesson.version
    ? lessonDrafts[lesson.id] : { version: lesson.version, step: 0, runId: uniqueId() });
  const [reveal, setReveal] = useState(0);
  const [hint, setHint] = useState(false);
  const [tries, setTries] = useState(0);
  const [guidedIndex, setGuidedIndex] = useState(0);
  const [feedback, setFeedback] = useState<Attempt | null>(null);
  const submitted = useRef(false);
  const clock = useActiveClock();
  const isMemory = lesson.worldId === 'M';
  const step = draft.step;
  const next = getNextLesson(completed);
  const header = <DetailHeader title={lesson.title} />;
  const canonical = guidedQuestion(lesson);
  const [generated] = useState(() => practiceForSkill(lesson.id, seeded([...draft.runId].reduce((a, value) => a + value.charCodeAt(0), 0))(1, 100000), 2));
  const current = step === 3 ? independentQuestion(lesson) : (guidedIndex === 0 && canonical) || generated[canonical ? guidedIndex - 1 : guidedIndex];
  const workedSteps = lesson.worked.split(/;\s+|\s+→\s+/).map((part) => part.trim()).filter(Boolean);
  const guidedDetails = reveal > 0;

  function save(value: LessonDraft) {
    setDraft(value);
    saveLesson(lesson.id, value);
  }

  function advance() {
    submitted.current = false;
    setFeedback(null);
    setHint(false);
    setReveal(0);
    setTries(0);
    clock.reset();
    save({ ...draft, step: step + 1 });
  }

  function submit(answer: string) {
    if (!current || submitted.current || !answer.trim()) return;
    submitted.current = true;
    clock.stop();
    const outcome = current.form === 'self' ? 'checked' : isCorrect(current, answer) ? 'correct' : 'incorrect';
    const attempt: Attempt = {
      question: current, response: answer, outcome, elapsedMs: clock.read(), skillId: lesson.id,
      generatorVersion: lesson.version, phase: step === 3 ? 'independent' : 'guided', assisted: step === 2 && hint,
    };
    if (step === 3 && !draft.firstAttempt) save({ ...draft, firstAttempt: attempt });
    setFeedback(attempt);
  }

  function feedbackNext() {
    if (!feedback) return;
    if (feedback.outcome === 'incorrect') {
      submitted.current = false;
      setFeedback(null);
      setTries(tries + 1);
      clock.reset();
      return;
    }
    if (step === 2 && guidedIndex === 0 && generated[canonical ? 0 : 1]) {
      submitted.current = false;
      setFeedback(null);
      setHint(false);
      setTries(0);
      setGuidedIndex(1);
      clock.reset();
      return;
    }
    if (step === 2) {
      advance();
      return;
    }
    completeLesson(lesson.id, { ...draft, firstAttempt: draft.firstAttempt ?? feedback });
    setDraft({ ...draft, step: 4 });
  }

  if (step === 4) {
    return <Screen detail header={header}>
      <Panel elevated>
        <Check {...icon} color={colors.secondary} />
        <Copy variant="headline" accessibilityRole="header">Lesson complete</Copy>
        <Copy tone="muted">{lesson.title} is now in your review schedule.</Copy>
      </Panel>
      {next && <Section title="Next lesson">
        <Copy variant="title">{next.title}</Copy>
        <Button arrow onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: next.id } })}>Start next lesson</Button>
      </Section>}
      {makeSkillQuestion(lesson.id, 1) && <Button secondary onPress={() => router.replace({ pathname: '/practice', params: { mode: 'skill', skills: lesson.id } })}>Practise this skill</Button>}
      <Button secondary onPress={() => router.dismissTo('/learn')}>Back to learning path</Button>
    </Screen>;
  }

  return <Screen key={step + ':' + guidedIndex} detail header={header}>
    <View style={{ gap: space.sm }}>
      <Meter value={step + 1} total={stages.length} label="Lesson steps" />
      <Copy variant="label" tone="muted">Step {step + 1} of {stages.length}</Copy>
      <Copy variant="headline" accessibilityRole="header">{stages[step]}</Copy>
    </View>
    {step === 0 && <Panel><Copy variant="section">{lesson.title}</Copy><Copy>{lesson.explanation}</Copy></Panel>}
    {step === 1 && <Panel>
      {lesson.id === 'F01' && <DotPlot count={5} layout="groups" />}
      {workedSteps.slice(0, reveal + 1).map((part, index) => <Copy key={index} accessibilityLiveRegion="polite">{part}</Copy>)}
    </Panel>}
    {step === 2 && <>
      {guidedDetails && <Panel><Copy variant="title">Guided example</Copy><Copy>{lesson.guided}</Copy></Panel>}
      {!guidedDetails && lesson.id !== 'F01' && <Button secondary icon={Lightbulb} onPress={() => setReveal(1)}>Show guided example</Button>}
    </>}
    {step < 2 && <Button arrow onPress={() => step === 1 && reveal < workedSteps.length - 1 ? setReveal(reveal + 1) : advance()}>
      {step === 1 && reveal < workedSteps.length - 1 ? 'Show next step' : 'Continue'}
    </Button>}
    {step === 2 && isMemory && <>
      <Copy tone="muted">Review the example, then try recalling a new sequence.</Copy>
      <Button arrow onPress={advance}>Continue</Button>
    </>}
    {step === 3 && isMemory && <>
      <Copy tone="muted">Complete a live round to finish this lesson.</Copy>
      <Button arrow onPress={() => router.replace({ pathname: '/memory', params: { lesson: lesson.id } })}>Start memory exercise</Button>
    </>}
    {step >= 2 && current && !isMemory && <>
      {step === 2 && <Copy variant="label" tone="muted">Guided question {guidedIndex + 1} of 2</Copy>}
      <QuestionPrompt question={current} />
      {step === 2 && !feedback && current.hint && (hint ? <Copy tone="muted" accessibilityLiveRegion="polite">{current.hint}</Copy> :
        <Button icon={Lightbulb} secondary onPress={() => setHint(true)}>Show hint</Button>)}
      <AnswerFeedback attempt={feedback}
        nextLabel={feedback?.outcome === 'incorrect' ? 'Try again' : step === 3 ? 'Finish lesson' : 'Continue'} onNext={feedbackNext} />
      {!feedback && <QuestionInput key={tries} question={current} onAnswer={submit} allowMultipleChoice />}
    </>}
  </Screen>;
}
