import { useState } from 'react';
import { Platform, Share, TextInput, View } from 'react-native';
import { usePreview } from '../src/preview-state';
import { decodeProgress, initialProgress, type Progress } from '../src/progress-model';
import { mathTextInput } from '../src/question-ui';
import { space, type ThemeMode, useTheme } from '../src/theme';
import { Button, Copy, DetailHeader, Options, PageTitle, Panel, Screen, Section } from '../src/ui';

const modes: { value: ThemeMode; label: string }[] = [
  { value: 'dark', label: 'Black' }, { value: 'light', label: 'White' }, { value: 'system', label: 'System' },
];
const goals = [5, 10, 15, 20, 30, 60].map((value) => ({ value, label: `${value} min` }));
const focuses = (['Everyday math', 'General mathematics', 'Quantitative'] as const).map((value) => ({ value, label: value }));
type DataPanel = 'export' | 'import' | 'restore' | 'reset';

export default function Settings() {
  const { colors, mode, setMode } = useTheme();
  const progress = usePreview();
  const [panel, setPanel] = useState<DataPanel>();
  const [raw, setRaw] = useState('');
  const [candidate, setCandidate] = useState<Progress>();
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function shareBackup() {
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([progress.backup()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'axiom-training-backup.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else {
      await Share.share({ message: progress.backup(), title: 'Axiom training backup' });
    }
  }

  function validateImport() {
    try { setCandidate(decodeProgress(raw)); setPanel('restore'); setMessage(''); }
    catch { setMessage('This backup could not be read. Paste a complete Axiom backup and try again.'); }
  }

  async function replace(value: Progress, success: string) {
    setSaving(true);
    try {
      await progress.replaceProgress(value);
      setPanel(undefined);
      setMessage(success);
      setCandidate(undefined);
      setRaw('');
    } catch { setMessage('The change could not be saved. Try again.'); }
    finally { setSaving(false); }
  }

  const fieldStyle = [mathTextInput, { color: colors.ink, borderColor: colors.outline, backgroundColor: colors.canvas, minHeight: 104 }];

  return <Screen detail header={<DetailHeader title="Axiom" />}>
    <PageTitle title="Settings" description="Customize your training and manage your history." />
    <Section title="Appearance"><Options choices={modes} selected={mode} onSelect={setMode} /></Section>
    <Section title="Daily goal"><Options choices={goals} selected={progress.goal} onSelect={progress.setGoal} /></Section>
    <Section title="Training focus"><Options choices={focuses} selected={progress.emphasis} onSelect={progress.setEmphasis} /></Section>
    <Section title="Countdown">
      <Copy tone="muted">Choose whether timed sessions display the seconds remaining.</Copy>
      <Options choices={[{ value: 'show', label: 'Show timer' }, { value: 'hide', label: 'Hide timer' }]}
        selected={progress.showTimer ? 'show' : 'hide'} onSelect={(value) => progress.setShowTimer(value === 'show')} />
    </Section>
    <Section title="Training data">
      <Copy tone="muted">Your training history is stored locally. Save a backup to carry it to another device.</Copy>
      {!panel && <View style={{ gap: space.sm }}>
        <Button secondary onPress={() => { setPanel('export'); setMessage(''); }}>Export backup</Button>
        <Button secondary onPress={() => { setPanel('import'); setMessage(''); }}>Restore backup</Button>
        <Button secondary onPress={() => { setPanel('reset'); setMessage(''); }}>Reset training history</Button>
      </View>}
      {panel && <Panel>
        {panel === 'export' && <>
          <Copy variant="title">Your backup</Copy>
          <TextInput accessibilityLabel="Backup data" value={progress.backup()} multiline editable={false} selectTextOnFocus style={fieldStyle} />
          <Button onPress={() => void shareBackup().catch(() => setMessage('The backup could not be shared.'))}>{Platform.OS === 'web' ? 'Download JSON' : 'Share backup'}</Button>
        </>}
        {panel === 'import' && <>
          <Copy variant="title">Paste your Axiom backup</Copy>
          <TextInput accessibilityLabel="Paste backup" multiline autoCorrect={false} autoCapitalize="none" value={raw} onChangeText={setRaw} style={fieldStyle} />
          <Button disabled={!raw.trim()} onPress={validateImport}>Check backup</Button>
        </>}
        {panel === 'restore' && candidate && <>
          <Copy variant="title">Replace your training data?</Copy>
          <Copy tone="muted">This backup contains {candidate.completed.length} cleared lessons and {candidate.results.length} sessions.</Copy>
          <Button disabled={saving} onPress={() => void replace(candidate, 'Backup restored.')}>Replace with backup</Button>
        </>}
        {panel === 'reset' && <>
          <Copy variant="title">Erase your training history?</Copy>
          <Copy tone="muted">This removes lessons, scores and review dates from this device.</Copy>
          <Button disabled={saving} onPress={() => void replace({ ...initialProgress, goal: progress.goal, emphasis: progress.emphasis, showTimer: progress.showTimer }, 'Training history reset.')}>Erase training history</Button>
        </>}
        <Button disabled={saving} secondary onPress={() => { setPanel(undefined); setMessage(''); setRaw(''); setCandidate(undefined); }}>Cancel</Button>
      </Panel>}
      {!!message && <Copy accessibilityLiveRegion="polite">{message}</Copy>}
    </Section>
  </Screen>;
}
