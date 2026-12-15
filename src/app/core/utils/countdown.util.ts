export interface CountdownSnapshot {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly isCompleted: boolean;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function calculateCountdown(
  targetTimestampMs: number,
  nowMs: number = Date.now(),
): CountdownSnapshot {
  if (!Number.isFinite(targetTimestampMs)) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isCompleted: true,
    };
  }

  const diff = targetTimestampMs - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isCompleted: true,
    };
  }

  const days = Math.floor(diff / MS_PER_DAY);
  const remAfterDays = diff % MS_PER_DAY;
  const hours = Math.floor(remAfterDays / MS_PER_HOUR);
  const remAfterHours = remAfterDays % MS_PER_HOUR;
  const minutes = Math.floor(remAfterHours / MS_PER_MINUTE);
  const seconds = Math.floor((remAfterHours % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    days,
    hours,
    minutes,
    seconds,
    isCompleted: false,
  };
}

export function padCountdownUnit(value: number, minDigits = 2): string {
  return String(Math.max(0, Math.floor(value))).padStart(minDigits, '0');
}
