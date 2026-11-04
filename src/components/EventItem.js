/**
 * მოვლენის ერთი ხაზი ისტორიაში: ფერადი აიკონი (მნიშვნელობის მიხედვით),
 * ტექსტი, ტიპი და დრო. წაუკითხავ მოვლენას ლურჯი წერტილი აქვს.
 */
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../theme';
import { severityStyle, timeAgo } from '../utils/format';

/** @param event მოვლენის ობიექტი სერვერიდან ({ message, severity, event_type_display, created_at, is_read }) */
export default function EventItem({ event }) {
  const { color, icon } = severityStyle(event.severity);

  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={22} color={color} />
      <View style={{ flex: 1 }}>
        <Text style={styles.message}>{event.message}</Text>
        <Text style={styles.meta}>
          {event.event_type_display} · {timeAgo(event.created_at)}
        </Text>
      </View>
      {!event.is_read ? <View style={styles.unreadDot} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  message: { color: colors.text, fontSize: 14 },
  meta: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
