/**
 * ერთი სენსორის ბარათი დეშბორდზე: აიკონი, სახელი, ადგილი, მდგომარეობა,
 * ბატარეა და ჩართვა/გამორთვის გადამრთველი.
 * თუ სენსორი ამოქმედებულია (მაგ: კარი ღიაა), ჩანს ღილაკი "ნორმაში დაბრუნება".
 */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { sensorIcon, sensorStatus } from '../utils/format';

/**
 * @param sensor    სენსორის ობიექტი სერვერიდან
 * @param onToggle  იძახება (sensor, ახალი_მნიშვნელობა) როცა გადამრთველს შეცვლიან
 * @param onReset   იძახება (sensor) როცა "ნორმაში დაბრუნებას" დააჭერენ
 */
export default function SensorCard({ sensor, onToggle, onReset }) {
  const status = sensorStatus(sensor);
  // ბატარეის აიკონი დონის მიხედვით
  const batteryIcon = sensor.battery > 60 ? 'battery-full' : sensor.battery > 25 ? 'battery-half' : 'battery-dead';
  const showReset = sensor.is_active && sensor.is_triggered && sensor.sensor_type !== 'temperature';

  return (
    <View style={[styles.card, sensor.is_triggered && sensor.is_active && { borderColor: status.color }]}>
      <View style={[styles.iconBox, { backgroundColor: `${status.color}22` }]}>
        <Ionicons name={sensorIcon(sensor.sensor_type)} size={22} color={status.color} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.name} numberOfLines={1}>
          {sensor.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {sensor.location} · <Ionicons name={batteryIcon} size={12} color={colors.textMuted} /> {sensor.battery}%
        </Text>
        <View style={styles.statusRow}>
          <Text style={[styles.status, { color: status.color }]}>{status.text}</Text>
          {showReset ? (
            <Pressable onPress={() => onReset(sensor)} hitSlop={8}>
              <Text style={styles.reset}>ნორმაში დაბრუნება</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <Switch
        value={sensor.is_active}
        onValueChange={(value) => onToggle(sensor, value)}
        trackColor={{ true: colors.primary, false: colors.cardAlt }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  iconBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontSize: 15, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: 4 },
  status: { fontSize: 13, fontWeight: '700' },
  reset: { color: colors.primary, fontSize: 12, fontWeight: '600' },
});
