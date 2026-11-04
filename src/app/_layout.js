/**
 * აპლიკაციის მთავარი Layout — პირველი ფაილი, რომელიც ეშვება.
 *
 * Expo Router-ში ფაილები src/app/ საქაღალდეში ავტომატურად ხდება ეკრანები:
 *   login.js          -> /login
 *   register.js       -> /register
 *   (tabs)/index.js   -> დეშბორდი (მთავარი ტაბი)
 *   (tabs)/cameras.js -> კამერები
 *   (tabs)/settings.js-> პარამეტრები
 *   camera/[id].js    -> ერთი კამერის გვერდი, მაგ: /camera/3
 *
 * Stack.Protected — "დაცული" ეკრანები: guard=true-ს დროს ხელმისაწვდომია, სხვა შემთხვევაში
 * Router ავტომატურად გადაიყვანს მომხმარებელს ხელმისაწვდომ ეკრანზე. ასე შეუსვლელი მომხმარებელი
 * მხოლოდ login/register-ს ხედავს, შესული კი — მხოლოდ აპლიკაციას.
 */
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Loader } from '../components/ui';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { colors } from '../theme';

/** ნავიგაცია, რომელიც მომხმარებლის შესვლის მდგომარეობის მიხედვით ეკრანებს აჩენს/მალავს. */
function RootNavigator() {
  const { user, isLoading } = useAuth();

  // სანამ შენახულ სესიას ვამოწმებთ — ჩატვირთვის ინდიკატორი
  if (isLoading) return <Loader />;

  const isLoggedIn = Boolean(user);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
      }}
    >
      {/* შესული მომხმარებლის ეკრანები */}
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="camera/[id]" options={{ headerShown: true, title: 'კამერა', headerBackTitle: 'უკან' }} />
      </Stack.Protected>

      {/* შეუსვლელი მომხმარებლის ეკრანები */}
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}

/** ძირითადი კომპონენტი: მთელ აპლიკაციას AuthProvider-ში ვახვევთ, რომ ყველა ეკრანს ჰქონდეს წვდომა useAuth()-ზე. */
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
}
