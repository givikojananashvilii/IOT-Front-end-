/**
 * ფანჯარა (Modal) ახალი კამერის დასამატებლად: სახელი და ადგილმდებარეობა.
 */
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, View } from 'react-native';

import { securityApi } from '../api/endpoints';
import { colors, radius, spacing } from '../theme';
import { Button, ErrorText, TextField } from './ui';

/**
 * @param visible   ჩანს თუ არა ფანჯარა
 * @param onClose   ფანჯრის დახურვა
 * @param onCreated იძახება ახალი კამერით, როცა წარმატებით დაემატა
 */
export default function AddCameraModal({ visible, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  /** ველების გასუფთავება და ფანჯრის დახურვა. */
  function close() {
    setName('');
    setLocation('');
    setError('');
    onClose();
  }

  /** ამოწმებს სახელს და სერვერზე ქმნის კამერას. */
  async function save() {
    if (!name.trim()) {
      setError('შეიყვანე კამერის სახელი');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const camera = await securityApi.createCamera({ name: name.trim(), location: location.trim() });
      onCreated(camera);
      close();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>ახალი კამერა</Text>
          <ErrorText message={error} />
          <TextField label="სახელი" placeholder="მაგ: ეზოს კამერა" value={name} onChangeText={setName} autoCapitalize="sentences" />
          <TextField label="ადგილმდებარეობა" placeholder="მაგ: ეზო" value={location} onChangeText={setLocation} autoCapitalize="sentences" />
          <View style={styles.actions}>
            <Button title="გაუქმება" variant="secondary" onPress={close} style={{ flex: 1 }} />
            <Button title="დამატება" onPress={save} loading={saving} style={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    paddingBottom: 40,
  },
  title: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
});
