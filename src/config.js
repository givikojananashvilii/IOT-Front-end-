/**
 * აპლიკაციის კონფიგურაცია — აქ განისაზღვრება, სად არის ბექენდ სერვერი.
 *
 * Expo Go-ში ტელეფონი კომპიუტერთან ერთ Wi-Fi ქსელშია. Expo თავად გვეუბნება
 * კომპიუტერის IP მისამართს (hostUri, მაგ: "192.168.1.15:8081"), ჩვენ კი იმავე
 * IP-ზე 8000 პორტს ვიყენებთ, სადაც Django გაშვებულია.
 *
 * თუ ავტომატური მისამართი არ მუშაობს, MANUAL_API_URL-ში ჩაწერე ხელით,
 * მაგ: "http://192.168.1.15:8000"
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// ხელით მითითებული მისამართი (ცარიელი = ავტომატური)
const MANUAL_API_URL = '';

// Django სერვერის პორტი
const BACKEND_PORT = 8000;

/**
 * ადგენს ბექენდის მისამართს:
 * 1. თუ MANUAL_API_URL შევსებულია — მას ვიყენებთ
 * 2. Expo Go-ში — კომპიუტერის IP, რომელიც Expo-მ მოგვაწოდა
 * 3. Android ემულატორში — 10.0.2.2 (ემულატორიდან კომპიუტერის მისამართი)
 * 4. სხვა შემთხვევაში (ბრაუზერი) — localhost
 */
function resolveApiUrl() {
  if (MANUAL_API_URL) return MANUAL_API_URL;

  const hostUri = Constants.expoConfig?.hostUri; // მაგ: "192.168.1.15:8081"
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:${BACKEND_PORT}`;
  }
  if (Platform.OS === 'android') return `http://10.0.2.2:${BACKEND_PORT}`;
  return `http://localhost:${BACKEND_PORT}`;
}

export const API_URL = resolveApiUrl();

// რამდენ მილიწამში ერთხელ განახლდეს მონაცემები ეკრანებზე
export const POLL_INTERVALS = {
  dashboard: 4000, // დეშბორდი — 4 წამი
  cameras: 5000, // კამერების სტატუსი — 5 წამი
  cameraThumb: 2000, // კამერის პატარა კადრი სიაში — 2 წამი
  cameraLive: 1000, // კამერის დიდი "ლაივ" კადრი — 1 წამი
};
