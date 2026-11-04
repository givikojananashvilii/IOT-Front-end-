/**
 * ერთი კამერის გვერდი (მაგ: /camera/3).
 *
 * - დიდი ლაივ კადრი (ახლდება ყოველ წამს)
 * - კამერის მართვა: ჩართვა/გამორთვა, ჩაწერა, მოძრაობის აღმოჩენა
 * - კამერის წაშლა
 * [id] ფაილის სახელში ნიშნავს "დინამიურ" პარამეტრს — useLocalSearchParams()-ით ვიღებთ.
 */
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import { securityApi } from '../../api/endpoints';
import CameraFeed from '../../components/CameraFeed';
import { SwitchRow } from '../../components/SettingRow';
import { Button, Card, ErrorText, Loader, SectionHeader } from '../../components/ui';
import { POLL_INTERVALS } from '../../config';
import { usePolling } from '../../hooks/usePolling';
import { colors, spacing } from '../../theme';
import { timeAgo } from '../../utils/format';

/** კამერის დეტალური ეკრანი. */
export default function CameraDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [camera, setCamera] = useState(null);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  /** კამერის მონაცემების ჩატვირთვა. */
  const loadCamera = useCallback(async () => {
    try {
      setCamera(await securityApi.camera(id));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  // სტატუსის განახლება (მაგ: განგაშის დროს ჩაწერა ავტომატურად ირთვება)
  usePolling(loadCamera, POLL_INTERVALS.cameras);

  /**
   * კამერის ერთი პარამეტრის შეცვლა (მაგ: { is_recording: true }).
   * ეკრანზე მაშინვე ვცვლით, შემდეგ სერვერის პასუხით ვაზუსტებთ.
   */
  async function updateField(field, value) {
    setCamera((prev) => ({ ...prev, [field]: value }));
    try {
      setCamera(await securityApi.updateCamera(id, { [field]: value }));
    } catch (e) {
      setError(e.message);
      loadCamera();
    }
  }

  /** კამერის წაშლა — სერვერზე წაშლის შემდეგ წინა გვერდზე ვბრუნდებით. */
  async function deleteCamera() {
    setDeleting(true);
    try {
      await securityApi.deleteCamera(id);
      router.back();
    } catch (e) {
      setError(e.message);
      setDeleting(false);
    }
  }

  /** დადასტურების ფანჯარა წაშლამდე (ბრაუზერში — window.confirm). */
  function confirmDelete() {
    const message = `ნამდვილად გსურს „${camera.name}“-ის წაშლა?`;
    if (Platform.OS === 'web') {
      if (globalThis.confirm(message)) deleteCamera();
      return;
    }
    Alert.alert('კამერის წაშლა', message, [
      { text: 'გაუქმება', style: 'cancel' },
      { text: 'წაშლა', style: 'destructive', onPress: deleteCamera },
    ]);
  }

  if (!camera) return error ? <ScrollView style={styles.screen} contentContainerStyle={styles.content}><ErrorText message={error} /></ScrollView> : <Loader />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* ზედა ზოლის სათაურად კამერის სახელს ვაყენებთ */}
      <Stack.Screen options={{ title: camera.name }} />

      <CameraFeed camera={camera} interval={POLL_INTERVALS.cameraLive} />
      <Text style={styles.location}>
        {camera.location || '—'} · დამატებულია {timeAgo(camera.created_at)}
      </Text>
      <ErrorText message={error} />

      <SectionHeader title="მართვა" />
      <Card style={{ paddingVertical: 0 }}>
        <SwitchRow
          icon="power-outline"
          title="კამერა ჩართულია"
          description="გამორთული კამერა არ იღებს და არ იწერს"
          value={camera.is_online}
          onValueChange={(v) => updateField('is_online', v)}
        />
        <SwitchRow
          icon="recording-outline"
          title="ჩაწერა"
          description="განგაშის დროს ავტომატურად ირთვება"
          value={camera.is_recording}
          onValueChange={(v) => updateField('is_recording', v)}
        />
        <SwitchRow
          icon="walk-outline"
          title="მოძრაობის აღმოჩენა"
          description="მოძრაობისას შეტყობინება და, სრული დაცვისას, განგაში"
          value={camera.motion_detection}
          onValueChange={(v) => updateField('motion_detection', v)}
          last
        />
      </Card>

      <Button
        title="კამერის წაშლა"
        icon="trash-outline"
        variant="danger"
        onPress={confirmDelete}
        loading={deleting}
        style={{ marginTop: spacing.xl }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  location: { color: colors.textMuted, fontSize: 13, marginTop: spacing.sm, marginBottom: spacing.sm },
});
