/**
 * რეგისტრაციის ეკრანი: სახელი, მომხმარებლის სახელი, ელფოსტა, პაროლი ×2.
 * რეგისტრაციის შემდეგ მომხმარებელი ავტომატურად შედის სისტემაში.
 */
import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, ErrorText, TextField } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';

/** რეგისტრაციის ფორმა. */
export default function RegisterScreen() {
  const { register } = useAuth();
  // ფორმის ყველა ველი ერთ ობიექტში
  const [form, setForm] = useState({ first_name: '', username: '', email: '', password: '', password2: '' });
  // სერვერიდან მოსული შეცდომები კონკრეტული ველებისთვის, მაგ: { email: ["უკვე დარეგისტრირებულია"] }
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** აბრუნებს ფუნქციას, რომელიც ფორმის კონკრეტულ ველს ცვლის. მაგ: update('email') */
  const update = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  /** ერთი ველის შეცდომის ტექსტი (თუ არის). */
  const fieldError = (key) => fieldErrors[key]?.[0];

  /** მარტივი შემოწმება ტელეფონზე, შემდეგ მოთხოვნა სერვერზე. */
  async function handleRegister() {
    setError('');
    setFieldErrors({});
    if (!form.username.trim() || !form.email.trim() || !form.password) {
      setError('შეავსე სავალდებულო ველები');
      return;
    }
    if (form.password !== form.password2) {
      setFieldErrors({ password2: ['პაროლები არ ემთხვევა'] });
      return;
    }
    setLoading(true);
    try {
      await register({ ...form, username: form.username.trim(), email: form.email.trim() });
    } catch (e) {
      // 400 — ვალიდაციის შეცდომა: ვაჩვენებთ შესაბამისი ველის ქვეშ
      if (e.status === 400 && e.data && typeof e.data === 'object') {
        setFieldErrors(e.data);
        if (e.data.non_field_errors || e.data.detail) setError(e.message);
      } else {
        setError(e.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>ანგარიშის შექმნა</Text>
          <Text style={styles.subtitle}>დარეგისტრირდი და მართე შენი სახლის დაცვა</Text>

          <ErrorText message={error} />
          <TextField label="სახელი" placeholder="გიორგი" value={form.first_name} onChangeText={update('first_name')} autoCapitalize="words" />
          <TextField label="მომხმარებლის სახელი *" placeholder="giorgi" value={form.username} onChangeText={update('username')} error={fieldError('username')} />
          <TextField label="ელფოსტა *" placeholder="mail@example.com" value={form.email} onChangeText={update('email')} keyboardType="email-address" error={fieldError('email')} />
          <TextField label="პაროლი *" placeholder="მინიმუმ 6 სიმბოლო" value={form.password} onChangeText={update('password')} secureTextEntry error={fieldError('password')} />
          <TextField label="გაიმეორე პაროლი *" value={form.password2} onChangeText={update('password2')} secureTextEntry error={fieldError('password2')} />

          <Button title="რეგისტრაცია" icon="person-add-outline" onPress={handleRegister} loading={loading} style={{ marginTop: spacing.sm }} />

          <View style={styles.footer}>
            <Text style={styles.muted}>უკვე გაქვს ანგარიში? </Text>
            <Link href="/login" style={styles.link}>
              შესვლა
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 15, marginTop: 4, marginBottom: spacing.xl },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  muted: { color: colors.textMuted },
  link: { color: colors.primary, fontWeight: '700' },
});
