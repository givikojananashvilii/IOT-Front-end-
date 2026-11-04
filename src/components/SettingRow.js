/**
 * პარამეტრების გვერდის ერთი ხაზი: აიკონი, სათაური, აღწერა და მარჯვნივ რაიმე ელემენტი
 * (გადამრთველი, ღილაკი და ა.შ.). თუ right არ გადაეცა და onPress არის — ისარი ჩანს.
 */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, spacing } from '../theme';

/**
 * @param icon         აიკონის სახელი
 * @param title        სათაური
 * @param description  მოკლე აღწერა (არასავალდებულო)
 * @param right        მარჯვენა ელემენტი (მაგ: <Switch />)
 * @param onPress      დაჭერისას რა მოხდეს (არასავალდებულო)
 * @param last         true — ბოლო ხაზია, ქვედა ხაზი არ ჩანს
 */
export default function SettingRow({ icon, title, description, right, onPress, last, color = colors.text }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[styles.row, !last && styles.divider]}>
      <Ionicons name={icon} size={22} color={color === colors.text ? colors.primary : color} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color }]}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null)}
    </Pressable>
  );
}

/** პარამეტრის ხაზი გადამრთველით (Switch) — ყველაზე ხშირი შემთხვევა. */
export function SwitchRow({ value, onValueChange, ...rowProps }) {
  return (
    <SettingRow
      {...rowProps}
      right={
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ true: colors.primary, false: colors.cardAlt }}
          thumbColor="#fff"
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  title: { fontSize: 15, fontWeight: '500' },
  description: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
});
