/**
 * დამხმარე ფუნქციები: დროის ფორმატირება, სენსორების/რეჟიმების აიკონები და ფერები.
 * აიკონები @expo/vector-icons-ის Ionicons ნაკრებიდანაა (https://icons.expo.fyi).
 */
import { colors } from '../theme';

/** აბრუნებს, რამდენი ხნის წინ მოხდა მოვლენა: "ახლახან", "5 წთ წინ", "2 სთ წინ"... */
export function timeAgo(isoDate) {
  if (!isoDate) return '';
  const seconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (seconds < 30) return 'ახლახან';
  if (seconds < 60) return `${seconds} წმ წინ`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} წთ წინ`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} სთ წინ`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} დღის წინ`;
  return new Date(isoDate).toLocaleDateString();
}

/** დაცვის თითოეული რეჟიმის წარწერა, აიკონი და ფერი. */
export const MODES = {
  disarmed: { label: 'გამორთული', short: 'გამორთვა', icon: 'lock-open-outline', color: colors.textMuted },
  armed_home: { label: 'დაცვა (სახლში ვარ)', short: 'სახლში', icon: 'home-outline', color: colors.warning },
  armed_away: { label: 'სრული დაცვა', short: 'წასული', icon: 'shield-checkmark-outline', color: colors.success },
};

/** რეჟიმის ინფორმაციას აბრუნებს (თუ უცნობია — "გამორთულს"). */
export function getModeInfo(mode) {
  return MODES[mode] ?? MODES.disarmed;
}

/** სენსორის ტიპის მიხედვით აიკონის სახელი. */
export function sensorIcon(type) {
  switch (type) {
    case 'door':
      return 'enter-outline';
    case 'window':
      return 'albums-outline';
    case 'motion':
      return 'walk-outline';
    case 'smoke':
      return 'flame-outline';
    case 'temperature':
      return 'thermometer-outline';
    default:
      return 'hardware-chip-outline';
  }
}

/**
 * სენსორის მიმდინარე მდგომარეობა ტექსტად და ფერად.
 * მაგ: კარი ამოქმედებულია -> { text: "ღიაა", color: ყვითელი }
 */
export function sensorStatus(sensor) {
  if (!sensor.is_active) return { text: 'გამორთულია', color: colors.textMuted };
  if (sensor.sensor_type === 'temperature') {
    const value = sensor.value ?? 0;
    return { text: `${value.toFixed(1)}°C`, color: value >= 45 ? colors.danger : colors.info };
  }
  if (!sensor.is_triggered) {
    const normal = { door: 'დაკეტილია', window: 'დაკეტილია', motion: 'მოძრაობა არ არის', smoke: 'ნორმა' };
    return { text: normal[sensor.sensor_type] ?? 'ნორმა', color: colors.success };
  }
  const triggered = { door: 'ღიაა!', window: 'ღიაა!', motion: 'მოძრაობა!', smoke: 'კვამლი!' };
  return {
    text: triggered[sensor.sensor_type] ?? 'ამოქმედდა',
    color: sensor.sensor_type === 'smoke' ? colors.danger : colors.warning,
  };
}

/** მოვლენის მნიშვნელობის (severity) მიხედვით ფერი და აიკონი. */
export function severityStyle(severity) {
  switch (severity) {
    case 'critical':
      return { color: colors.danger, icon: 'alert-circle' };
    case 'warning':
      return { color: colors.warning, icon: 'warning' };
    default:
      return { color: colors.info, icon: 'information-circle' };
  }
}
