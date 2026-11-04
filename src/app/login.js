/**
 * შესვლის ეკრანი: მომხმარებლის სახელი + პაროლი.
 * წარმატებული შესვლისას AuthContext-ში user ივსება და Stack.Protected
 * ავტომატურად გადაგვიყვანს დეშბორდზე.
 */
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, ErrorText, TextField } from '../components/ui';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';

/** შესვლის ფორმა. */
export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /** ამოწმებს, რომ ველები შევსებულია, და სერვერზე აგზავნის შესვლის მოთხოვნას. */
  async function handleLogin() {
    if (!username.trim() || !password) {
      setError('შეავსე ყველა ველი');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(username, password);
    } catch (e) {
      // 401 — არასწორი მონაცემები, სხვა — კავშირის ან სერვერის პრობლემა
      setError(e.status === 401 ? 'მომხმარებლის სახელი ან პაროლი არასწორია' : e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Ionicons name="shield-checkmark" size={64} color={colors.primary} />
            <Text style={styles.title}>Home Guard</Text>
            <Text style={styles.subtitle}>სახლის დაცვის სისტემა</Text>
          </View>

          <ErrorText message={error} />
          <TextField
            label="მომხმარებლის სახელი"
            placeholder="username"
            value={username}
            onChangeText={setUsername}
            textContentType="username"
          />
          <TextField
            label="პაროლი"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="password"
            onSubmitEditing={handleLogin}
          />
          <Button title="შესვლა" icon="log-in-outline" onPress={handleLogin} loading={loading} style={{ marginTop: spacing.sm }} />

          <View style={styles.footer}>
            <Text style={styles.muted}>არ გაქვს ანგარიში? </Text>
            <Link href="/register" style={styles.link}>
              რეგისტრაცია
            </Link>
          </View>
          {/* სერვერის მისამართი — კავშირის პრობლემის დროს სასარგებლოა */}
          <Text style={styles.server}>სერვერი: {API_URL}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  logo: { alignItems: 'center', marginBottom: 40 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: spacing.md },
  subtitle: { color: colors.textMuted, fontSize: 15, marginTop: 4 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  muted: { color: colors.textMuted },
  link: { color: colors.primary, fontWeight: '700' },
  server: { color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: spacing.xl, opacity: 0.6 },
});
