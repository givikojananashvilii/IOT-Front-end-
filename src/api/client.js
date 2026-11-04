/**
 * HTTP კლიენტი — ყველა მოთხოვნა ბექენდზე ამ ფაილის გავლით მიდის.
 *
 * რას აკეთებს:
 * 1. ყოველ მოთხოვნას ამატებს JWT ტოკენს (Authorization: Bearer ...)
 * 2. თუ სერვერმა 401 დააბრუნა (ტოკენს ვადა გაუვიდა) — refresh ტოკენით იღებს ახალს
 *    და მოთხოვნას ავტომატურად იმეორებს
 * 3. სერვერის შეცდომებს ქართულ, გასაგებ ტექსტად აქცევს
 */
import { API_URL } from '../config';
import * as storage from './storage';

const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const REQUEST_TIMEOUT_MS = 10000;

// ტოკენებს მეხსიერებაშიც ვინახავთ, რომ ყოველ მოთხოვნაზე საცავიდან არ წავიკითხოთ
let accessToken = null;
let refreshToken = null;
// ფუნქცია, რომელიც გამოიძახება, როცა სესია საბოლოოდ ამოიწურა (AuthContext აყენებს)
let unauthorizedHandler = null;
// მიმდინარე refresh მოთხოვნა — რომ ერთდროულად რამდენიმე refresh არ გაიგზავნოს
let refreshPromise = null;

/** შეცდომის კლასი, რომელიც სერვერის პასუხის სტატუსს და მონაცემებსაც ინახავს. */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/** აპლიკაციის გაშვებისას საცავიდან კითხულობს შენახულ ტოკენებს. აბრუნებს true-ს, თუ ტოკენი არსებობს. */
export async function loadTokens() {
  accessToken = await storage.getItem(ACCESS_KEY);
  refreshToken = await storage.getItem(REFRESH_KEY);
  return Boolean(accessToken);
}

/** ინახავს ახალ ტოკენებს (შესვლის, რეგისტრაციის ან პაროლის შეცვლის შემდეგ). */
export async function saveTokens({ access, refresh }) {
  accessToken = access;
  await storage.setItem(ACCESS_KEY, access);
  if (refresh) {
    refreshToken = refresh;
    await storage.setItem(REFRESH_KEY, refresh);
  }
}

/** შლის ტოკენებს (გასვლისას). */
export async function clearTokens() {
  accessToken = null;
  refreshToken = null;
  await storage.removeItem(ACCESS_KEY);
  await storage.removeItem(REFRESH_KEY);
}

/** აბრუნებს მიმდინარე access ტოკენს — საჭიროა კამერის სურათის ჩამოსატვირთად. */
export function getAccessToken() {
  return accessToken;
}

/** AuthContext აქ არეგისტრირებს ფუნქციას, რომელიც სესიის ამოწურვისას მომხმარებელს გამოიყვანს. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/**
 * სერვერის შეცდომის პასუხიდან ამოიღებს წასაკითხ ტექსტს.
 * Django REST Framework შეცდომებს აბრუნებს ასე: {"detail": "..."} ან {"password": ["..."]}
 */
export function extractErrorMessage(data) {
  if (!data) return 'დაფიქსირდა შეცდომა';
  if (typeof data === 'string') return data;
  if (data.detail) return String(data.detail);
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const value = data[firstKey];
    return Array.isArray(value) ? String(value[0]) : String(value);
  }
  return 'დაფიქსირდა შეცდომა';
}

/** fetch დროის ლიმიტით — თუ სერვერი 10 წამში არ პასუხობს, მოთხოვნას ვწყვეტთ. */
async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch {
    throw new ApiError(`სერვერთან კავშირი ვერ დამყარდა (${API_URL}). შეამოწმე, რომ ბექენდი გაშვებულია.`, 0, null);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * refresh ტოკენით იღებს ახალ access ტოკენს.
 * თუ რამდენიმე მოთხოვნამ ერთდროულად მიიღო 401, ყველა ერთსა და იმავე refresh-ს დაელოდება.
 */
async function refreshAccessToken() {
  if (!refreshToken) return false;
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetchWithTimeout(`${API_URL}/api/auth/refresh/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken }),
        });
        if (!res.ok) return false;
        const data = await res.json();
        await saveTokens({ access: data.access, refresh: data.refresh });
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

/**
 * მთავარი ფუნქცია API მოთხოვნისთვის.
 *
 * @param {string} path    მისამართი, მაგ: "/api/dashboard/"
 * @param {object} options method ("GET", "POST"...), body (ობიექტი), auth (ტოკენი დაერთოს თუ არა)
 * @returns პასუხი JSON ობიექტად
 *
 * მაგალითი:  await apiRequest('/api/system/mode/', { method: 'POST', body: { mode: 'armed_away' } })
 */
export async function apiRequest(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetchWithTimeout(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // 401 — ტოკენს ვადა გაუვიდა: ვცდილობთ განახლებას და მოთხოვნას ერთხელ ვიმეორებთ
  if (res.status === 401 && auth && retry) {
    const refreshed = await refreshAccessToken();
    if (refreshed) return apiRequest(path, { method, body, auth, retry: false });
    // refresh-მაც ვერ უშველა — მომხმარებელი უნდა გავიდეს და თავიდან შევიდეს
    unauthorizedHandler?.();
  }

  // 204 No Content (მაგ: წაშლა) — პასუხს სხეული არ აქვს
  const text = await res.text();
  const data = text ? safeJsonParse(text) : null;

  if (!res.ok) {
    throw new ApiError(extractErrorMessage(data), res.status, data);
  }
  return data;
}

/** JSON-ის უსაფრთხო წაკითხვა — თუ პასუხი JSON არ არის, ტექსტს აბრუნებს. */
function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
