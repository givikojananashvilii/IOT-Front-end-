/**
 * კამერის "ლაივ" გამოსახულება.
 *
 * როგორ მუშაობს: ყოველ N მილიწამში სერვერიდან ახალ კადრს (JPEG) ვითხოვთ
 * /api/cameras/<id>/snapshot/ მისამართზე. კადრები სწრაფად იცვლება და ვიდეოს ეფექტი იქმნება
 * (ასე მუშაობს ბევრი IP კამერა და ESP32-CAM-იც, ე.წ. "snapshot polling").
 *
 * expo-image-ს ვიყენებთ, რადგან ახალი კადრის ჩატვირთვამდე ძველს აჩვენებს — ეკრანი არ ციმციმებს.
 */
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cameraSnapshotSource } from '../api/endpoints';
import { usePolling } from '../hooks/usePolling';
import { colors, radius } from '../theme';

/**
 * @param camera    კამერის ობიექტი სერვერიდან
 * @param interval  რამდენ მილიწამში ერთხელ განახლდეს კადრი
 * @param style     დამატებითი სტილი (მაგ: სიმაღლე)
 */
export default function CameraFeed({ camera, interval = 1000, style }) {
  // tick — მთვლელი, რომლის შეცვლაც ახალ მისამართს და, შესაბამისად, ახალ კადრს იწვევს
  const [tick, setTick] = useState(Date.now());
  const [failed, setFailed] = useState(false);

  // კამერა ჩართულია — ვანახლებთ კადრს. გამორთულია — პოლინგი ჩერდება
  usePolling(() => setTick(Date.now()), interval, camera.is_online);

  // გამორთული კამერა — სურათის ნაცვლად შავი ფონი აიკონით
  if (!camera.is_online) {
    return (
      <View style={[styles.frame, styles.placeholder, style]}>
        <Ionicons name="videocam-off-outline" size={36} color={colors.textMuted} />
        <Text style={styles.placeholderText}>კამერა გამორთულია</Text>
      </View>
    );
  }

  return (
    <View style={[styles.frame, style]}>
      <Image
        source={cameraSnapshotSource(camera, tick)}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        cachePolicy="none"
        transition={0}
        onLoad={() => setFailed(false)}
        onError={() => setFailed(true)}
      />
      {/* LIVE ნიშანი ზედა მარცხენა კუთხეში */}
      <View style={styles.liveBadge}>
        <View style={[styles.liveDot, failed && { backgroundColor: colors.textMuted }]} />
        <Text style={styles.liveText}>{failed ? 'კავშირი არ არის' : 'LIVE'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  placeholder: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  placeholderText: { color: colors.textMuted, fontSize: 13 },
  liveBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  liveText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
