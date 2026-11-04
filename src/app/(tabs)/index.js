/**
 * დეშბორდი — მთავარი გვერდი.
 *
 * აჩვენებს:
 * 1. სისტემის სტატუსს (დაცვაზეა თუ არა, განგაში)
 * 2. რეჟიმის გადამრთველს (გამორთვა / სახლში / წასული)
 * 3. სტატისტიკას (კამერები, სენსორები, წაუკითხავი მოვლენები)
 * 4. სიმულაციის ღილაკს (შემთხვევითი მოვლენა — სადემონსტრაციოდ)
 * 5. სენსორების სიას
 * 6. ბოლო მოვლენებს
 *
 * მონაცემები ყოველ 4 წამში ახლდება (usePolling), ასე ახალი მოვლენები თავისით ჩნდება.
 */
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';

import { authApi, securityApi } from '../../api/endpoints';
import EventItem from '../../components/EventItem';
import ModeSelector from '../../components/ModeSelector';
import SensorCard from '../../components/SensorCard';
import StatTile from '../../components/StatTile';
import StatusCard from '../../components/StatusCard';
import { Button, Card, ErrorText, Loader, SectionHeader } from '../../components/ui';
import { POLL_INTERVALS } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { usePolling } from '../../hooks/usePolling';
import { colors, spacing } from '../../theme';

/** დეშბორდის ეკრანი. */
export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  // სერვერიდან მოსული მონაცემები: { system, stats, sensors, recent_events }
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // რეჟიმი, რომლის ჩართვაც მიმდინარეობს (ღილაკზე ინდიკატორისთვის)
  const [pendingMode, setPendingMode] = useState(null);
  const [simulating, setSimulating] = useState(false);
  // ვიბრაცია განგაშზე — პარამეტრებიდან (alarm_sound)
  const [alarmSound, setAlarmSound] = useState(true);
  // წინა მდგომარეობა — რომ ვიბრაცია მხოლოდ განგაშის დაწყებისას მოხდეს, არა ყოველ განახლებაზე
  const wasAlarm = useRef(false);

  /** სერვერიდან დეშბორდის მონაცემების ჩატვირთვა. */
  const loadDashboard = useCallback(async () => {
    try {
      setData(await securityApi.dashboard());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // ავტომატური განახლება, სანამ ეკრანი ჩანს
  usePolling(loadDashboard, POLL_INTERVALS.dashboard);

  // პარამეტრებს ერთხელ ვკითხულობთ — უნდა ვიბრირებდეს თუ არა ტელეფონი განგაშზე
  useEffect(() => {
    authApi
      .getSettings()
      .then((s) => setAlarmSound(s.alarm_sound))
      .catch(() => {});
  }, []);

  // როცა განგაში ახლახან ჩაირთო — ტელეფონი ვიბრირებს
  const isAlarm = Boolean(data?.system.is_alarm_triggered);
  useEffect(() => {
    if (isAlarm && !wasAlarm.current && alarmSound) {
      Vibration.vibrate([0, 500, 300, 500, 300, 500]);
    }
    wasAlarm.current = isAlarm;
  }, [isAlarm, alarmSound]);

  /** ეკრანის ქვევით ჩამოწევით განახლება (pull-to-refresh). */
  async function onRefresh() {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  }

  /** დაცვის რეჟიმის შეცვლა და მონაცემების განახლება. */
  async function changeMode(mode) {
    setPendingMode(mode);
    try {
      await securityApi.setMode(mode);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    } finally {
      setPendingMode(null);
    }
  }

  /** შემთხვევითი მოვლენის გენერირება (სენსორის ან კამერის სიმულაცია). */
  async function simulate() {
    setSimulating(true);
    try {
      await securityApi.simulate();
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    } finally {
      setSimulating(false);
    }
  }

  /**
   * სენსორის ჩართვა/გამორთვა. ეკრანზე მაშინვე ვცვლით (optimistic update),
   * რომ აპლიკაცია სწრაფი ჩანდეს, შემდეგ სერვერზე ვინახავთ.
   */
  async function toggleSensor(sensor, isActive) {
    setData((prev) => ({
      ...prev,
      sensors: prev.sensors.map((s) => (s.id === sensor.id ? { ...s, is_active: isActive } : s)),
    }));
    try {
      await securityApi.updateSensor(sensor.id, { is_active: isActive });
    } catch (e) {
      setError(e.message);
    }
    loadDashboard();
  }

  /** ამოქმედებული სენსორის ნორმაში დაბრუნება. */
  async function resetSensor(sensor) {
    try {
      await securityApi.resetSensor(sensor.id);
      loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  /** ყველა მოვლენის წაკითხულად მონიშვნა. */
  async function markAllRead() {
    try {
      await securityApi.markAllRead();
      loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  // პირველი ჩატვირთვა: თუ შეცდომაა — ვაჩვენებთ, თუ არა — ინდიკატორს
  if (!data) {
    return error ? (
      <View style={styles.center}>
        <ErrorText message={error} />
        <Button title="თავიდან ცდა" onPress={loadDashboard} />
      </View>
    ) : (
      <Loader />
    );
  }

  const { system, stats, sensors, recent_events: events } = data;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
    >
      <Text style={styles.greeting}>გამარჯობა, {user?.first_name || user?.username} 👋</Text>
      <ErrorText message={error} />

      <StatusCard system={system} onDisarm={() => changeMode('disarmed')} disarming={pendingMode === 'disarmed'} />

      <SectionHeader title="დაცვის რეჟიმი" />
      <ModeSelector value={system.mode} onChange={changeMode} pending={pendingMode} />

      <View style={styles.stats}>
        <StatTile
          icon="videocam-outline"
          label="კამერები"
          value={`${stats.cameras_online}/${stats.cameras_total}`}
          color={colors.info}
          onPress={() => router.push('/cameras')}
        />
        <StatTile
          icon="hardware-chip-outline"
          label="სენსორები"
          value={`${stats.sensors_active}/${stats.sensors_total}`}
          color={stats.sensors_triggered ? colors.warning : colors.success}
        />
        <StatTile
          icon="notifications-outline"
          label="წაუკითხავი"
          value={stats.unread_events}
          color={stats.unread_events ? colors.danger : colors.textMuted}
          onPress={markAllRead}
        />
      </View>

      <Button
        title="სიმულაცია: შემთხვევითი მოვლენა"
        icon="flash-outline"
        variant="secondary"
        onPress={simulate}
        loading={simulating}
        style={{ marginTop: spacing.lg }}
      />

      <SectionHeader title={`სენსორები (${sensors.length})`} />
      {sensors.map((sensor) => (
        <SensorCard key={sensor.id} sensor={sensor} onToggle={toggleSensor} onReset={resetSensor} />
      ))}

      <SectionHeader
        title="ბოლო მოვლენები"
        actionLabel={stats.unread_events ? 'ყველას წაკითხვა' : undefined}
        onAction={markAllRead}
      />
      <Card style={{ paddingVertical: 0 }}>
        {events.length === 0 ? (
          <Text style={styles.empty}>მოვლენები ჯერ არ არის</Text>
        ) : (
          events.map((event) => <EventItem key={event.id} event={event} />)
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background },
  greeting: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.lg },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
});
