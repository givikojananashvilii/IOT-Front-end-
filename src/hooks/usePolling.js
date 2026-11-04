/**
 * usePolling — ფუნქციას იძახებს ყოველ N მილიწამში, მაგრამ მხოლოდ მაშინ, როცა ეკრანი ჩანს.
 *
 * ასე მონაცემები "ცოცხლად" ახლდება (მაგ: დეშბორდზე ახალი მოვლენები ჩნდება),
 * ხოლო როცა მომხმარებელი სხვა ტაბზე გადადის, მოთხოვნები ჩერდება და ბატარეა არ იხარჯება.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

/**
 * @param {Function} callback  გამოსაძახებელი ფუნქცია (მაგ: მონაცემების ჩატვირთვა)
 * @param {number}   interval  ინტერვალი მილიწამებში
 * @param {boolean}  enabled   false — პოლინგი გამორთულია
 */
export function usePolling(callback, interval, enabled = true) {
  // ref-ში ვინახავთ ბოლო callback-ს, რომ ტაიმერი ყოველ რენდერზე თავიდან არ შეიქმნას
  const savedCallback = useRef(callback);
  savedCallback.current = callback;

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      // ეკრანზე შესვლისთანავე ერთხელ ვიძახებთ, შემდეგ — ინტერვალით
      savedCallback.current();
      const id = setInterval(() => savedCallback.current(), interval);
      // ეკრანიდან გასვლისას ტაიმერს ვაჩერებთ
      return () => clearInterval(id);
    }, [interval, enabled])
  );
}
