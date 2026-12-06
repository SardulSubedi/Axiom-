import { Delete } from 'lucide-react-native';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { icon, radius, size, space, type, useTheme } from './theme';
import { Button, Copy, Target } from './ui';

const digitRows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']];

export function AnswerPad({ value, onChange, onSubmit, minLength = 1, maxLength = 5, signed = false }: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  minLength?: number;
  signed?: boolean;
  maxLength?: number;
}) {
  const { colors } = useTheme();
  const negative = signed && value.startsWith('-');
  const digits = negative ? value.slice(1) : value;
  const atLimit = value.length >= maxLength;
  const canSubmit = /^\d+$/.test(digits) && digits.length >= minLength && value.length <= maxLength;
  const inputStyle = [styles.input, { backgroundColor: colors.surface, borderColor: colors.outline }];
  const utilityStyle = [styles.utility, { backgroundColor: colors.surface, borderColor: colors.outline }];

  function changeSign() {
    if (negative) onChange(digits);
    else if (!atLimit) onChange('-' + value);
  }

  function submit() {
    if (canSubmit) onSubmit();
  }

  function renderDigit(digit: string) {
    return (
      <Target
        key={digit}
        onPress={() => { if (!atLimit) onChange(value + digit); }}
        style={[styles.key, { backgroundColor: colors.raised }]}
      >
        <Copy variant="section" style={styles.numeral}>{digit}</Copy>
      </Target>
    );
  }

  const clearKey = (
    <Target
      accessibilityLabel="Clear answer"
      disabled={!value}
      onPress={() => onChange('')}
      style={[signed ? styles.clear : styles.key, utilityStyle]}
    >
      <Copy variant="label" tone="muted">Clear</Copy>
    </Target>
  );

  return (
    <View style={styles.answerPad}>
      <View style={styles.keyRow}>
        {Platform.OS === 'web' ? (
          <TextInput
            accessibilityLabel="Your answer"
            value={value}
            onChangeText={(next) => onChange((signed ? next.replace(/[^0-9-]/g, '').replace(/(?!^)-/g, '') : next.replace(/\D/g, '')).slice(0, maxLength))}
            onSubmitEditing={submit}
            blurOnSubmit={false}
            maxLength={maxLength}
            showSoftInputOnFocus={false}
            inputMode="none"
            autoComplete="off"
            placeholder="Your answer"
            placeholderTextColor={colors.muted}
            selectionColor={colors.focus}
            style={[inputStyle, styles.webInput, value ? type.section : type.title, { color: colors.ink }]}
          />
        ) : (
          <View
            accessible
            accessibilityLabel="Your answer"
            accessibilityValue={{ text: value || 'Empty' }}
            accessibilityLiveRegion="polite"
            style={[inputStyle, styles.readout]}
          >
            <Copy variant={value ? 'section' : 'title'} tone={value ? 'ink' : 'muted'} style={styles.numeral}>
              {value || 'Your answer'}
            </Copy>
          </View>
        )}
        {signed && clearKey}
      </View>
      <View style={styles.pad}>
        {digitRows.map((row) => (
          <View key={row[0]} style={styles.keyRow}>
            {row.map(renderDigit)}
          </View>
        ))}
        <View style={styles.keyRow}>
          {signed ? (
            <Target
              accessibilityLabel="Change sign"
              disabled={atLimit && !negative}
              onPress={changeSign}
              style={[styles.key, utilityStyle, negative && { backgroundColor: colors.active }]}
            >
              <Copy variant="section" tone={negative ? 'ink' : 'muted'}>±</Copy>
            </Target>
          ) : clearKey}
          {renderDigit('0')}
          <Target
            accessibilityLabel="Delete last character"
            disabled={!value}
            onPress={() => onChange(value.slice(0, -1))}
            style={[styles.key, utilityStyle]}
          >
            <Delete {...icon} color={colors.muted} />
          </Target>
        </View>
      </View>
      <Button onPress={submit} disabled={!canSubmit}>Check answer</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  answerPad: { alignSelf: 'center', width: '100%', maxWidth: 360, gap: space.sm },
  pad: { gap: space.sm },
  input: { flex: 1, minWidth: 0, minHeight: size.action, borderRadius: radius.control, borderCurve: 'continuous', borderWidth: 1, paddingHorizontal: space.sm, paddingVertical: space.sm },
  webInput: { textAlign: 'center', fontVariant: ['tabular-nums'] },
  readout: { justifyContent: 'center', alignItems: 'center' },
  numeral: { fontVariant: ['tabular-nums'], textAlign: 'center' },
  keyRow: { flexDirection: 'row', gap: space.sm },
  key: { flex: 1, minWidth: size.touch, minHeight: size.touch, paddingVertical: space.sm, borderRadius: radius.small, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  utility: { borderWidth: 1 },
  clear: { minWidth: size.touch, minHeight: size.touch, padding: space.sm, borderRadius: radius.small, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});

