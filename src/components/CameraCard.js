/**
 * კამერის ბარათი კამერების სიაში: პატარა ლაივ კადრი, სახელი, ადგილი და სტატუსის ნიშნები.
 * დაჭერისას კამერის დეტალურ გვერდზე გადადის.
 */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { POLL_INTERVALS } from '../config';
import { colors, radius, spacing } from '../theme';
import CameraFeed from './CameraFeed';

/** პატარა ფერადი ნიშანი (მაგ: "REC", "მოძრაობის აღმოჩენა"). */
function Badge({ icon, label, color }) {
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

/**
 * @param camera   კამერის ობიექტი სერვერიდან
 * @param onPress  დაჭერისას გამოსაძახებელი ფუნქცია
 */
export default function CameraCard({ camera, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <CameraFeed camera={camera} interval={POLL_INTERVALS.cameraThumb} />

      <View style={styles.info}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{camera.name}</Text>
          <Text style={styles.location}>{camera.location || '—'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>

      <View style={styles.badges}>
        <Badge
          icon={camera.is_online ? 'radio-button-on' : 'radio-button-off'}
          label={camera.is_online ? 'ონლაინ' : 'ოფლაინ'}
          color={camera.is_online ? colors.success : colors.textMuted}
        />
        {camera.is_recording ? <Badge icon="recording" label="REC" color={colors.danger} /> : null}
        {camera.motion_detection ? <Badge icon="walk-outline" label="მოძრაობის აღმოჩენა" color={colors.info} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  info: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  location: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 11, fontWeight: '600' },
});
