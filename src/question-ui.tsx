import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { answerChoices } from './answer-choices';
import { useAnswerEntry } from './answer-entry';
import { AnswerPad } from './answer-pad';
import { answerLabels, type Question } from './answers';
import { DotPlot, LessonDiagram } from './diagrams';
import { radius, size, space, type, useTheme } from './theme';
import { Button, Copy, Options, Panel } from './ui';

const entryModes = [
  { value: 'choice', label: 'Multiple choice' },
  { value: 'manual', label: 'Manual entry' },
] as const;

export function QuestionPrompt({ question }: { question: Question }) {
  const short = question.prompt.length <= 24;
  return (
    <Panel style={short ? { alignItems: 'center' } : undefined}>
      <Copy variant={short ? 'headline' : 'section'} accessibilityRole="header">{question.prompt}</Copy>
      {question.dots !== undefined && <DotPlot count={question.dots} layout={question.layout} />}
      {question.diagram && <LessonDiagram diagram={question.diagram} />}
    </Panel>
  );
}

export function QuestionInput({ question, onAnswer, allowMultipleChoice = false }: {
  question: Question;
  onAnswer: (answer: string) => void;
  allowMultipleChoice?: boolean;
}) {
  const choices = useMemo(() => allowMultipleChoice ? answerChoices(question) : undefined, [allowMultipleChoice, question]);
  const [entry, setEntry] = useAnswerEntry(!!choices);
  const visibleChoices = choices ? entry === 'choice' && choices : question.choices;
  return <View style={styles.group}>
    {!!choices && <Options choices={[...entryModes]} selected={entry} onSelect={setEntry} />}
    {visibleChoices ? <View style={styles.group}>
      {visibleChoices.map((choice) => <Button key={choice} secondary onPress={() => onAnswer(choice)}>{choice}</Button>)}
    </View> : <ManualQuestionInput question={question} onAnswer={onAnswer} />}
  </View>;
}

function ManualQuestionInput({ question, onAnswer }: { question: Question; onAnswer: (answer: string) => void }) {
  const [input, setInput] = useState('');
  const [second, setSecond] = useState('');
  const secondField = useRef<ComponentRef<typeof TextInput>>(null);
  const { colors } = useTheme();
  if (question.form === 'integer' || question.form === 'counterexample') {
    return <AnswerPad value={input} onChange={setInput} onSubmit={() => onAnswer(input)} maxLength={10} signed />;
  }
  if (question.fields) {
    const ready = !!input.trim() && !!second.trim();
    const style = [styles.input, { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.outline }];
    const submit = () => { if (ready) onAnswer(`${input}, ${second}`); };
    return <View style={styles.group}>
      <Copy variant="label">{question.fields[0]}</Copy>
      <TextInput accessibilityLabel={question.fields[0]} value={input} onChangeText={setInput} maxLength={18}
        autoCapitalize="none" autoCorrect={false} returnKeyType="next" onSubmitEditing={() => secondField.current?.focus()} style={style} />
      <Copy variant="label">{question.fields[1]}</Copy>
      <TextInput ref={secondField} accessibilityLabel={question.fields[1]} value={second} onChangeText={setSecond} maxLength={18}
        autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={submit} style={style} />
      <Button disabled={!ready} onPress={submit}>Check answer</Button>
    </View>;
  }
  const label = question.inputLabel ?? answerLabels[question.form] ?? (question.form === 'self' ? 'Write your reasoning, then compare it with the solution.' : undefined);
  return <View style={styles.group}>
    {question.choices?.map((choice) => <Copy key={choice} tone="muted">{choice}</Copy>)}
    {!!label && <Copy tone="muted">{label}</Copy>}
    <TextInput
      accessibilityLabel="Your answer" placeholder="Your answer" placeholderTextColor={colors.muted}
      value={input} maxLength={160} autoCapitalize="none" autoCorrect={false} returnKeyType="done"
      onChangeText={setInput} onSubmitEditing={() => input.trim() && onAnswer(input)}
      style={[styles.input, { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.outline }]}
      selectionColor={colors.focus}
    />
    <Button onPress={() => onAnswer(input)} disabled={!input.trim()}>{question.form === 'self' ? 'Compare solution' : 'Check answer'}</Button>
  </View>;
}

export const mathTextInput = { ...type.title, minHeight: size.action, borderWidth: 1, borderRadius: radius.control, paddingHorizontal: space.md, paddingVertical: space.sm };
const styles = StyleSheet.create({ group: { gap: space.sm }, input: mathTextInput });
