/**
 * ტოკენების უსაფრთხო შენახვა ტელეფონზე.
 *
 * ტელეფონზე ვიყენებთ expo-secure-store-ს (დაშიფრული საცავი: iOS Keychain / Android Keystore),
 * ბრაუზერში კი, სადაც SecureStore არ არსებობს — localStorage-ს.
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

/** კითხულობს მნიშვნელობას გასაღებით. თუ არ არსებობს, აბრუნებს null-ს. */
export async function getItem(key) {
  if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

/** ინახავს მნიშვნელობას გასაღებით. */
export async function setItem(key, value) {
  if (isWeb) {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

/** შლის მნიშვნელობას (მაგ: გასვლისას ტოკენებს ვშლით). */
export async function removeItem(key) {
  if (isWeb) {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
