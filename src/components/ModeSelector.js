/**
 * დაცვის რეჟიმის ასარჩევი სამი ღილაკი: გამორთვა / სახლში / წასული.
 * არჩეული რეჟიმი ფერით გამოიყოფა.
 */
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { MODES } from '../utils/format';

/**
 * @param value     მიმდინარე რეჟიმი ("disarmed" | "armed_home" | "armed_away")
 * @param onChange  იძახება ახალი რეჟიმით, როცა მომხმარებელი ღილაკს დააჭერს
 * @param pending   რეჟიმი, რომლის ჩართვაც ახლა მიმდინარეობს (ინდიკატორის საჩვენებლად)
 */
export default function ModeSelector({ value, onChange, pending }) {
  return (
    <View style={styles.row}>
      {Object.entries(MODES).map(([key, mode]) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => !selected && onChange(key)}
            disabled={Boolean(pending)}
            style={[styles.button, selected && { backgroundColor: `${mode.color}22`, borderColor: mode.color }]}
          >
            {pending === key ? (
              <ActivityIndicator color={mode.color} />
            ) : (
              <Ionicons name={mode.icon} size={24} color={selected ? mode.color : colors.textMuted} />
            )}
            <Text style={[styles.label, selected && { color: mode.color }]}>{mode.short}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  button: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 6,
  },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
});
