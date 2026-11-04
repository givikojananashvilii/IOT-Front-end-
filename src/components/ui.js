/**
 * საბაზისო UI კომპონენტები, რომლებიც ყველა ეკრანზე მეორდება:
 * ღილაკი, შეყვანის ველი, ბარათი, სექციის სათაური, შეცდომის ტექსტი.
 * ერთხელ ვწერთ და ყველგან ვიყენებთ — დიზაინი ერთნაირი რჩება.
 */
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing } from '../theme';

/**
 * ღილაკი.
 * variant: "primary" (ლურჯი), "secondary" (ნაცრისფერი), "danger" (წითელი)
 * loading: true — ღილაკზე ჩატვირთვის ინდიკატორი ჩანს და დაჭერა არ მუშაობს
 */
export function Button({ title, onPress, variant = 'primary', icon, loading = false, disabled = false, style }) {
  const background = {
    primary: colors.primary,
    secondary: colors.cardAlt,
    danger: colors.danger,
  }[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color="#fff" style={{ marginRight: spacing.sm }} /> : null}
          <Text style={styles.buttonText}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/** შეყვანის ველი სათაურით. ყველა დამატებითი პარამეტრი (secureTextEntry და ა.შ.) TextInput-ს გადაეცემა. */
export function TextField({ label, error, style, ...inputProps }) {
  return (
    <View style={[{ marginBottom: spacing.md }, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, error ? { borderColor: colors.danger } : null]}
        {...inputProps}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

/** ბარათი — მომრგვალებული კუთხეებით მუქი ფონი, რომელშიც კონტენტი ჯგუფდება. */
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** სექციის სათაური, მარჯვნივ არასავალდებულო ღილაკით (მაგ: "ყველას წაკითხვა"). */
export function SectionHeader({ title, actionLabel, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** წითელი შეცდომის შეტყობინება (თუ message ცარიელია, არაფერს აჩვენებს). */
export function ErrorText({ message }) {
  if (!message) return null;
  return (
    <View style={styles.errorBox}>
      <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

/** სრული ეკრანის ჩატვირთვის ინდიკატორი. */
export function Loader() {
  return (
    <View style={styles.loader}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  label: { color: colors.textMuted, fontSize: 13, marginBottom: 6 },
  input: {
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
  },
  fieldError: { color: colors.danger, fontSize: 12, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  sectionAction: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: { color: colors.danger, flex: 1, fontSize: 14 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
