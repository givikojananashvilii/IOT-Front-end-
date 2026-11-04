/**
 * ბექენდის ყველა endpoint ერთ ადგილას.
 * ეკრანები პირდაპირ URL-ებს არ წერენ — იძახებენ აქაურ ფუნქციებს, მაგ: securityApi.dashboard()
 */
import { API_URL } from '../config';
import { apiRequest, getAccessToken } from './client';

/** ავტორიზაცია და მომხმარებლის პროფილი (/api/auth/...) */
export const authApi = {
  /** შესვლა — აბრუნებს { access, refresh } ტოკენებს */
  login: (username, password) =>
    apiRequest('/api/auth/login/', { method: 'POST', body: { username, password }, auth: false }),

  /** რეგისტრაცია — აბრუნებს { user, tokens } */
  register: (data) => apiRequest('/api/auth/register/', { method: 'POST', body: data, auth: false }),

  /** შესული მომხმარებლის მონაცემები */
  me: () => apiRequest('/api/auth/me/'),

  /** პროფილის რედაქტირება (სახელი, გვარი, ელფოსტა) */
  updateMe: (data) => apiRequest('/api/auth/me/', { method: 'PATCH', body: data }),

  /** აპლიკაციის პარამეტრები */
  getSettings: () => apiRequest('/api/auth/settings/'),

  /** პარამეტრის შეცვლა, მაგ: updateSettings({ push_notifications: false }) */
  updateSettings: (data) => apiRequest('/api/auth/settings/', { method: 'PATCH', body: data }),

  /** პაროლის შეცვლა — აბრუნებს ახალ ტოკენებს */
  changePassword: (oldPassword, newPassword) =>
    apiRequest('/api/auth/change-password/', {
      method: 'POST',
      body: { old_password: oldPassword, new_password: newPassword },
    }),
};

/** დაცვის სისტემა: დეშბორდი, სენსორები, კამერები, მოვლენები */
export const securityApi = {
  /** დეშბორდის ყველა მონაცემი: { system, stats, sensors, recent_events } */
  dashboard: () => apiRequest('/api/dashboard/'),

  /** სისტემის მდგომარეობა: { name, mode, is_alarm_triggered ... } */
  system: () => apiRequest('/api/system/'),

  /** სისტემის (სახლის) სახელის შეცვლა */
  updateSystem: (data) => apiRequest('/api/system/', { method: 'PATCH', body: data }),

  /** დაცვის რეჟიმის შეცვლა: "disarmed" | "armed_home" | "armed_away" */
  setMode: (mode) => apiRequest('/api/system/mode/', { method: 'POST', body: { mode } }),

  /** შემთხვევითი მოვლენის სიმულაცია (სადემონსტრაციოდ) */
  simulate: () => apiRequest('/api/simulate/', { method: 'POST' }),

  /** სენსორის ცვლილება, მაგ: updateSensor(3, { is_active: false }) */
  updateSensor: (id, data) => apiRequest(`/api/sensors/${id}/`, { method: 'PATCH', body: data }),

  /** სენსორის ნორმაში დაბრუნება (მაგ: კარი დაიკეტა) */
  resetSensor: (id) => apiRequest(`/api/sensors/${id}/reset/`, { method: 'POST' }),

  /** კამერების სია */
  cameras: () => apiRequest('/api/cameras/'),

  /** ერთი კამერა */
  camera: (id) => apiRequest(`/api/cameras/${id}/`),

  /** ახალი კამერის დამატება { name, location } */
  createCamera: (data) => apiRequest('/api/cameras/', { method: 'POST', body: data }),

  /** კამერის ცვლილება, მაგ: updateCamera(2, { is_recording: true }) */
  updateCamera: (id, data) => apiRequest(`/api/cameras/${id}/`, { method: 'PATCH', body: data }),

  /** კამერის წაშლა */
  deleteCamera: (id) => apiRequest(`/api/cameras/${id}/`, { method: 'DELETE' }),

  /** მოვლენების ისტორია */
  events: (limit = 50) => apiRequest(`/api/events/?limit=${limit}`),

  /** ყველა მოვლენის წაკითხულად მონიშვნა */
  markAllRead: () => apiRequest('/api/events/mark-all-read/', { method: 'POST' }),
};

/**
 * აბრუნებს კამერის კადრის "წყაროს" Image კომპონენტისთვის.
 * ?t=<დრო> — ყოველ ჯერზე ახალი მისამართი, რომ ტელეფონმა ქეშიდან ძველი სურათი არ აჩვენოს.
 * ტოკენს ჰედერში ვატანთ, რადგან ეს endpoint-იც დახურულია.
 */
export function cameraSnapshotSource(camera, tick) {
  return {
    uri: `${API_URL}${camera.snapshot_url}?t=${tick}`,
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  };
}
