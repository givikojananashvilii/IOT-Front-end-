/**
 * დეშბორდის მთავარი ბარათი — დაცვის სისტემის მდგომარეობა.
 * ჩვეულებრივ აჩვენებს რეჟიმს, ხოლო განგაშის დროს წითლად ციმციმებს და
 * აჩვენებს ღილაკს "განგაშის გათიშვა".
 */
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { getModeInfo, timeAgo } from '../utils/format';
import { Button } from './ui';

/**
 * @param system      სისტემის ობიექტი სერვერიდან ({ name, mode, is_alarm_triggered, updated_at })
 * @param onDisarm    ფუნქცია, რომელიც განგაშის გათიშვისას იძახება
 * @param disarming   true — გათიშვის მოთხოვნა მიმდინარეობს
 */
export default function StatusCard({ system, onDisarm, disarming }) {
  const alarm = system.is_alarm_triggered;
  const mode = getModeInfo(system.mode);
  const color = alarm ? colors.danger : mode.color;

  // ციმციმის ანიმაცია განგაშის დროს (გამჭვირვალობა 1 -> 0.4 -> 1 ...)
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!alarm) {
      pulse.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.4, duration: 500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    loop.start();
    // კომპონენტის გაქრობისას ან განგაშის გათიშვისას ანიმაციას ვაჩერებთ
    return () => loop.stop();
  }, [alarm, pulse]);

  return (
    <View style={[styles.card, { borderColor: color, backgroundColor: alarm ? 'rgba(239,68,68,0.12)' : colors.card }]}>
      <View style={styles.row}>
        <Animated.View style={[styles.iconCircle, { backgroundColor: `${color}22`, opacity: pulse }]}>
          <Ionicons name={alarm ? 'alarm' : mode.icon} size={40} color={color} />
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text style={styles.caption}>{system.name}</Text>
          <Text style={[styles.title, { color }]}>{alarm ? 'განგაში!' : mode.label}</Text>
          <Text style={styles.caption}>
            {alarm ? 'დაფიქსირდა შეჭრის ან საფრთხის ნიშანი' : `განახლდა ${timeAgo(system.updated_at)}`}
          </Text>
        </View>
      </View>
      {alarm ? (
        <Button
          title="განგაშის გათიშვა"
          icon="notifications-off-outline"
          variant="danger"
          onPress={onDisarm}
          loading={disarming}
          style={{ marginTop: spacing.lg }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 2, padding: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  iconCircle: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', marginVertical: 2 },
  caption: { color: colors.textMuted, fontSize: 13 },
});
