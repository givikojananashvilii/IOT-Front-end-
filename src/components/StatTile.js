/**
 * პატარა სტატისტიკის ბარათი (მაგ: "კამერები 3/3").
 * დეშბორდზე სამი ასეთი ბარათი გვერდიგვერდ დგას.
 */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing } from '../theme';

/**
 * @param icon     აიკონის სახელი
 * @param label    წარწერა (მაგ: "კამერები")
 * @param value    მნიშვნელობა (მაგ: "3/3")
 * @param color    აიკონის ფერი
 * @param onPress  არასავალდებულო — დაჭერისას რა მოხდეს
 */
export default function StatTile({ icon, label, value, color = colors.primary, onPress }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.tile}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'flex-start',
    gap: 4,
  },
  value: { color: colors.text, fontSize: 20, fontWeight: '800' },
  label: { color: colors.textMuted, fontSize: 12 },
});
