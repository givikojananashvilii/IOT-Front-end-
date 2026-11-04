/**
 * კამერების გვერდი — ყველა კამერა ლაივ კადრებით.
 *
 * - თითო კამერის ბარათზე ჩანს პატარა "ლაივ" გამოსახულება (ახლდება 2 წამში ერთხელ)
 * - ზედა მარჯვენა "+" ღილაკით ახალი კამერის დამატება
 * - ბარათზე დაჭერით კამერის დეტალურ გვერდზე გადასვლა (camera/[id].js)
 */
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRouter } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { securityApi } from '../../api/endpoints';
import AddCameraModal from '../../components/AddCameraModal';
import CameraCard from '../../components/CameraCard';
import { ErrorText, Loader } from '../../components/ui';
import { POLL_INTERVALS } from '../../config';
import { usePolling } from '../../hooks/usePolling';
import { colors, spacing } from '../../theme';

/** კამერების სიის ეკრანი. */
export default function CamerasScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [cameras, setCameras] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  /** სერვერიდან კამერების სიის ჩატვირთვა. */
  const loadCameras = useCallback(async () => {
    try {
      setCameras(await securityApi.cameras());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // კამერების სტატუსის (ონლაინ/REC) ავტომატური განახლება
  usePolling(loadCameras, POLL_INTERVALS.cameras);

  // ზედა ზოლში (header) "+" ღილაკის დამატება
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => setShowAdd(true)} hitSlop={10} style={{ marginRight: spacing.lg }}>
          <Ionicons name="add-circle-outline" size={28} color={colors.primary} />
        </Pressable>
      ),
    });
  }, [navigation]);

  /** ჩამოწევით განახლება. */
  async function onRefresh() {
    setRefreshing(true);
    await loadCameras();
    setRefreshing(false);
  }

  if (!cameras) return error ? <View style={styles.center}><ErrorText message={error} /></View> : <Loader />;

  const onlineCount = cameras.filter((c) => c.is_online).length;

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
      >
        <Text style={styles.summary}>
          {onlineCount} / {cameras.length} კამერა ონლაინ
        </Text>
        <ErrorText message={error} />

        {cameras.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="videocam-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>კამერები არ არის. დააჭირე „+“-ს დასამატებლად.</Text>
          </View>
        ) : (
          cameras.map((camera) => (
            <CameraCard key={camera.id} camera={camera} onPress={() => router.push(`/camera/${camera.id}`)} />
          ))
        )}
      </ScrollView>

      <AddCameraModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onCreated={(camera) => setCameras((prev) => [...prev, camera])}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background },
  summary: { color: colors.textMuted, fontSize: 14, marginBottom: spacing.md },
  empty: { alignItems: 'center', paddingVertical: 60, gap: spacing.md },
  emptyText: { color: colors.textMuted, textAlign: 'center' },
});
