/**
 * ავტორიზაციის კონტექსტი — ინახავს, ვინ არის შესული, და ყველა ეკრანს აწვდის
 * login / register / logout ფუნქციებს.
 *
 * Context React-ში არის "გლობალური მდგომარეობა": ნებისმიერ კომპონენტს შეუძლია
 * useAuth()-ით მიიღოს მომხმარებელი ისე, რომ props-ით გადაცემა არ დასჭირდეს.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { clearTokens, loadTokens, saveTokens, setUnauthorizedHandler } from '../api/client';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

/** კომპონენტი, რომელიც მთელ აპლიკაციას "ახვევს" და ავტორიზაციის მდგომარეობას მართავს. */
export function AuthProvider({ children }) {
  // შესული მომხმარებელი (null — არავინ არ არის შესული)
  const [user, setUser] = useState(null);
  // true — სანამ შენახულ სესიას ვამოწმებთ (აპლიკაციის გახსნისას)
  const [isLoading, setIsLoading] = useState(true);

  /** გასვლა: ტოკენების წაშლა და მომხმარებლის განულება (ავტომატურად login ეკრანზე გადავა). */
  const logout = useCallback(async () => {
    await clearTokens();
    setUser(null);
  }, []);

  // აპლიკაციის გახსნისას: თუ ტოკენი შენახულია, ვცდილობთ მომხმარებლის ჩატვირთვას
  useEffect(() => {
    setUnauthorizedHandler(logout);

    /** აღადგენს წინა სესიას — მომხმარებელს ყოველ ჯერზე თავიდან შესვლა არ სჭირდება. */
    async function restoreSession() {
      try {
        const hasToken = await loadTokens();
        if (hasToken) setUser(await authApi.me());
      } catch {
        // ტოკენი ძველია ან სერვერი მიუწვდომელია — login ეკრანს ვაჩვენებთ
        await clearTokens();
      } finally {
        setIsLoading(false);
      }
    }
    restoreSession();
  }, [logout]);

  /** შესვლა: სერვერიდან ტოკენების მიღება, შენახვა და პროფილის ჩატვირთვა. */
  const login = useCallback(async (username, password) => {
    const tokens = await authApi.login(username.trim(), password);
    await saveTokens(tokens);
    setUser(await authApi.me());
  }, []);

  /** რეგისტრაცია: ახალი ანგარიში და მაშინვე შესვლა. */
  const register = useCallback(async (data) => {
    const result = await authApi.register(data);
    await saveTokens(result.tokens);
    setUser(result.user);
  }, []);

  // useMemo — ობიექტი თავიდან მხოლოდ მაშინ იქმნება, როცა რაიმე შეიცვალა
  const value = useMemo(
    () => ({ user, isLoading, login, register, logout, setUser }),
    [user, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** hook, რომლითაც ნებისმიერი ეკრანი იღებს ავტორიზაციის მონაცემებს: const { user, logout } = useAuth(); */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth უნდა გამოიყენო AuthProvider-ის შიგნით');
  return ctx;
}
