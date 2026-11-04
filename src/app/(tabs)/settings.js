/**
 * პარამეტრების (სეთინგების) გვერდი.
 *
 * სექციები:
 * 1. პროფილი — სახელი, გვარი, ელფოსტა (რედაქტირებადი) და სახლის სახელი
 * 2. შეტყობინებები — push, ელფოსტა, განგაშის ხმა/ვიბრაცია
 * 3. დაცვა — მოძრაობის მგრძნობელობა, ღამის ავტომატური დაცვა
 * 4. პაროლის შეცვლა
 * 5. აპლიკაციის შესახებ + გასვლა
 *
 * გადამრთველის შეცვლისთანავე ცვლილება სერვერზე ინახება (ცალკე "შენახვა" ღილაკი არ სჭირდება).
 */
import { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { saveTokens } from '../../api/client';
import { authApi, securityApi } from '../../api/endpoints';
import SettingRow, { SwitchRow } from '../../components/SettingRow';
import { Button, Card, ErrorText, Loader, SectionHeader, TextField } from '../../components/ui';
import { API_URL } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { usePolling } from '../../hooks/usePolling';
import { colors, radius, spacing } from '../../theme';

// მოძრაობის მგრძნობელობის ვარიანტები
const SENSITIVITY_OPTIONS = [
  { value: 'low', label: 'დაბალი' },
  { value: 'medium', label: 'საშუალო' },
  { value: 'high', label: 'მაღალი' },
];
// ღამის ავტომატური დაცვის დროის ვარიანტები
const AUTO_ARM_TIMES = ['22:00', '23:00', '00:00', '01:00'];

/** ჰორიზონტალური ღილაკების ჯგუფი, საიდანაც ერთი ვარიანტი აირჩევა (მაგ: დაბალი/საშუალო/მაღალი). */
function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.segmented}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text style={[styles.segmentText, selected && { color: '#fff' }]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** პარამეტრების ეკრანი. */
export default function SettingsScreen() {
  const { user, setUser, logout } = useAuth();
  const [settings, setSettings] = useState(null);
  const [homeName, setHomeName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // პროფილის რედაქტირების ფორმა
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState({ first_name: '', last_name: '', email: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // პაროლის შეცვლის ფორმა
  const [showPassword, setShowPassword] = useState(false);
  const [passwords, setPasswords] = useState({ old: '', new: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  /** ჩატვირთავს პარამეტრებს და სახლის სახელს (ეკრანზე ყოველი შესვლისას). */
  const loadSettings = useCallback(async () => {
    try {
      const [s, system] = await Promise.all([authApi.getSettings(), securityApi.system()]);
      setSettings(s);
      setHomeName(system.name);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // დიდი ინტერვალი — პრაქტიკულად მხოლოდ ეკრანზე შესვლისას იტვირთება
  usePolling(loadSettings, 60000);

  /** მოკლე შეტყობინება "შენახულია", რომელიც 2 წამში ქრება. */
  function flash(text) {
    setMessage(text);
    setTimeout(() => setMessage(''), 2000);
  }

  /** ერთი პარამეტრის შეცვლა და სერვერზე შენახვა. შეცდომისას ძველ მნიშვნელობას ვაბრუნებთ. */
  async function updateSetting(key, value) {
    const previous = settings;
    setSettings((prev) => ({ ...prev, [key]: value }));
    try {
      setSettings(await authApi.updateSettings({ [key]: value }));
      setError('');
    } catch (e) {
      setSettings(previous);
      setError(e.message);
    }
  }

  /** პროფილის რედაქტირების რეჟიმის ჩართვა — ფორმას ვავსებთ მიმდინარე მონაცემებით. */
  function startEditProfile() {
    setProfile({ first_name: user.first_name, last_name: user.last_name, email: user.email });
    setEditingProfile(true);
  }

  /** პროფილის და სახლის სახელის შენახვა. */
  async function saveProfile() {
    setSavingProfile(true);
    try {
      const [updatedUser] = await Promise.all([
        authApi.updateMe(profile),
        securityApi.updateSystem({ name: homeName.trim() || 'ჩემი სახლი' }),
      ]);
      setUser(updatedUser);
      setEditingProfile(false);
      setError('');
      flash('პროფილი შენახულია');
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingProfile(false);
    }
  }

  /** პაროლის შეცვლა. სერვერი ახალ ტოკენებს აბრუნებს, რომლებსაც ვინახავთ. */
  async function changePassword() {
    if (!passwords.old || !passwords.new) {
      setError('შეავსე ორივე ველი');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await authApi.changePassword(passwords.old, passwords.new);
      await saveTokens(res.tokens);
      setPasswords({ old: '', new: '' });
      setShowPassword(false);
      setError('');
      flash('პაროლი შეიცვალა');
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingPassword(false);
    }
  }

  /** გასვლა დადასტურებით. */
  function confirmLogout() {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('ნამდვილად გსურს გასვლა?')) logout();
      return;
    }
    Alert.alert('გასვლა', 'ნამდვილად გსურს ანგარიშიდან გასვლა?', [
      { text: 'გაუქმება', style: 'cancel' },
      { text: 'გასვლა', style: 'destructive', onPress: logout },
    ]);
  }

  if (!settings) return error ? <View style={styles.center}><ErrorText message={error} /></View> : <Loader />;

  // მომხმარებლის ინიციალები ავატარისთვის, მაგ: "გ" ან "G"
  const initials = (user.first_name || user.username).charAt(0).toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <ErrorText message={error} />
      {message ? <Text style={styles.success}>✓ {message}</Text> : null}

      {/* ---------- პროფილი ---------- */}
      <Card>
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.username}</Text>
            <Text style={styles.muted}>@{user.username}</Text>
            <Text style={styles.muted}>{user.email}</Text>
          </View>
        </View>

        {editingProfile ? (
          <View style={{ marginTop: spacing.lg }}>
            <TextField label="სახელი" value={profile.first_name} onChangeText={(v) => setProfile((p) => ({ ...p, first_name: v }))} autoCapitalize="words" />
            <TextField label="გვარი" value={profile.last_name} onChangeText={(v) => setProfile((p) => ({ ...p, last_name: v }))} autoCapitalize="words" />
            <TextField label="ელფოსტა" value={profile.email} onChangeText={(v) => setProfile((p) => ({ ...p, email: v }))} keyboardType="email-address" />
            <TextField label="სახლის სახელი" value={homeName} onChangeText={setHomeName} autoCapitalize="sentences" />
            <View style={styles.buttonRow}>
              <Button title="გაუქმება" variant="secondary" onPress={() => setEditingProfile(false)} style={{ flex: 1 }} />
              <Button title="შენახვა" onPress={saveProfile} loading={savingProfile} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Button title="პროფილის რედაქტირება" icon="create-outline" variant="secondary" onPress={startEditProfile} style={{ marginTop: spacing.lg }} />
        )}
      </Card>

      {/* ---------- შეტყობინებები ---------- */}
      <SectionHeader title="შეტყობინებები" />
      <Card style={{ paddingVertical: 0 }}>
        <SwitchRow
          icon="notifications-outline"
          title="Push შეტყობინებები"
          description="განგაშის და მოვლენების შესახებ"
          value={settings.push_notifications}
          onValueChange={(v) => updateSetting('push_notifications', v)}
        />
        <SwitchRow
          icon="mail-outline"
          title="ელფოსტით შეტყობინება"
          description={user.email}
          value={settings.email_alerts}
          onValueChange={(v) => updateSetting('email_alerts', v)}
        />
        <SwitchRow
          icon="volume-high-outline"
          title="განგაშის ვიბრაცია"
          description="ტელეფონი ვიბრირებს განგაშის დროს"
          value={settings.alarm_sound}
          onValueChange={(v) => updateSetting('alarm_sound', v)}
          last
        />
      </Card>

      {/* ---------- დაცვა ---------- */}
      <SectionHeader title="დაცვა" />
      <Card>
        <Text style={styles.label}>მოძრაობის სენსორის მგრძნობელობა</Text>
        <Segmented
          options={SENSITIVITY_OPTIONS}
          value={settings.motion_sensitivity}
          onChange={(v) => updateSetting('motion_sensitivity', v)}
        />
        <View style={{ marginTop: spacing.md }}>
          <SwitchRow
            icon="moon-outline"
            title="ღამის ავტომატური დაცვა"
            description="დაცვა ავტომატურად ჩაირთოს არჩეულ დროს"
            value={settings.auto_arm_night}
            onValueChange={(v) => updateSetting('auto_arm_night', v)}
            last={!settings.auto_arm_night}
          />
        </View>
        {settings.auto_arm_night ? (
          <View style={{ marginTop: spacing.md }}>
            <Text style={styles.label}>ჩართვის დრო</Text>
            <Segmented
              options={AUTO_ARM_TIMES.map((t) => ({ value: t, label: t }))}
              value={settings.auto_arm_time}
              onChange={(v) => updateSetting('auto_arm_time', v)}
            />
          </View>
        ) : null}
      </Card>

      {/* ---------- ანგარიში ---------- */}
      <SectionHeader title="ანგარიში" />
      <Card style={{ paddingVertical: 0 }}>
        <SettingRow
          icon="key-outline"
          title="პაროლის შეცვლა"
          onPress={() => setShowPassword((v) => !v)}
          last={!showPassword}
        />
        {showPassword ? (
          <View style={{ paddingVertical: spacing.md }}>
            <TextField label="ძველი პაროლი" value={passwords.old} onChangeText={(v) => setPasswords((p) => ({ ...p, old: v }))} secureTextEntry />
            <TextField label="ახალი პაროლი" value={passwords.new} onChangeText={(v) => setPasswords((p) => ({ ...p, new: v }))} secureTextEntry />
            <Button title="პაროლის შეცვლა" onPress={changePassword} loading={savingPassword} />
          </View>
        ) : null}
      </Card>

      {/* ---------- აპლიკაციის შესახებ ---------- */}
      <SectionHeader title="აპლიკაციის შესახებ" />
      <Card style={{ paddingVertical: 0 }}>
        <SettingRow icon="server-outline" title="სერვერი" description={API_URL} />
        <SettingRow icon="information-circle-outline" title="ვერსია" description="Home Guard 1.0.0" />
        <SettingRow icon="log-out-outline" title="გასვლა" color={colors.danger} onPress={confirmLogout} last />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background },
  success: { color: colors.success, marginBottom: spacing.md, fontWeight: '600' },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  name: { color: colors.text, fontSize: 18, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  buttonRow: { flexDirection: 'row', gap: spacing.md },
  label: { color: colors.textMuted, fontSize: 13, marginBottom: spacing.sm },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.cardAlt,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  segment: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
  segmentSelected: { backgroundColor: colors.primary },
  segmentText: { color: colors.textMuted, fontWeight: '600', fontSize: 13 },
});
