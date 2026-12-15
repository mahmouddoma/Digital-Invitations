import { WeddingEventConfig, WeddingVenueConfig } from '../config/wedding-invitation.config';

export interface CalendarDateParts {
  readonly year: number;
  readonly monthIndex: number; // 0..11
  readonly day: number; // 1..31
}

export interface CalendarCell {
  readonly key: string;
  readonly dayNumber: number | null;
  readonly isWeddingDay: boolean;
  readonly ariaLabel: string | null;
}

export interface MonthCalendarModel {
  readonly monthLabel: string;
  readonly year: number;
  readonly weekdayLabels: readonly string[];
  readonly cells: readonly CalendarCell[];
  readonly weddingDay: number;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS_SUN_FIRST = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAYS_MON_FIRST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/**
 * Extracts calendar year/month/day directly from an ISO-8601 date string's local calendar date
 * (YYYY-MM-DD...) so the displayed wedding day never shifts due to the viewer's browser timezone.
 */
export function parseEventCalendarDate(isoStart: string): CalendarDateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoStart.trim());
  if (match) {
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (
      Number.isInteger(year) &&
      monthIndex >= 0 &&
      monthIndex <= 11 &&
      day >= 1 &&
      day <= 31
    ) {
      return { year, monthIndex, day };
    }
  }

  const fallback = new Date(isoStart);
  return {
    year: fallback.getUTCFullYear(),
    monthIndex: fallback.getUTCMonth(),
    day: fallback.getUTCDate(),
  };
}

export function buildMonthCalendar(
  isoStart: string,
  weekStartsOn: 0 | 1 = 0,
): MonthCalendarModel {
  const { year, monthIndex, day: weddingDay } = parseEventCalendarDate(isoStart);
  const firstDayUtcWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const leadingBlanks =
    weekStartsOn === 1 ? (firstDayUtcWeekday + 6) % 7 : firstDayUtcWeekday;

  const monthLabel = MONTH_NAMES[monthIndex];
  const cells: CalendarCell[] = [];

  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push({
      key: `lead-${i}`,
      dayNumber: null,
      isWeddingDay: false,
      ariaLabel: null,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const isWeddingDay = day === weddingDay;
    cells.push({
      key: `day-${day}`,
      dayNumber: day,
      isWeddingDay,
      ariaLabel: isWeddingDay
        ? `${monthLabel} ${day}, ${year} — Wedding Day`
        : `${monthLabel} ${day}, ${year}`,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let i = 0; i < trailing; i += 1) {
      cells.push({
        key: `trail-${i}`,
        dayNumber: null,
        isWeddingDay: false,
        ariaLabel: null,
      });
    }
  }

  return {
    monthLabel,
    year,
    weekdayLabels: weekStartsOn === 1 ? WEEKDAYS_MON_FIRST : WEEKDAYS_SUN_FIRST,
    cells,
    weddingDay,
  };
}

function formatUtcIcsStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function generateWeddingIcsContent(
  event: WeddingEventConfig,
  venue: WeddingVenueConfig,
  now: Date = new Date(),
): string {
  const start = new Date(event.isoStart);
  const safeStart = Number.isNaN(start.getTime()) ? now : start;
  const durationMs = Math.max(1, event.durationHours) * 60 * 60 * 1000;
  const end = new Date(safeStart.getTime() + durationMs);

  const locationText = venue.isDemoVenue
    ? `${venue.name} (${venue.demoLabel})`
    : [venue.name, ...venue.addressLines].filter(Boolean).join(', ');

  const uid = `dawa-wedding-${formatUtcIcsStamp(safeStart)}@dawa-stationery.local`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DAWA//Blush Romance Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUtcIcsStamp(now)}`,
    `DTSTART:${formatUtcIcsStamp(safeStart)}`,
    `DTEND:${formatUtcIcsStamp(end)}`,
    `SUMMARY:${escapeIcsText(event.calendarTitle)}`,
    `DESCRIPTION:${escapeIcsText(`${event.calendarDescription} (${event.timezoneLabel})`)}`,
    `LOCATION:${escapeIcsText(locationText)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

export function triggerIcsDownload(
  doc: Document,
  filename: string,
  icsContent: string,
): boolean {
  const win = doc.defaultView;
  if (!win || typeof URL.createObjectURL !== 'function') {
    return false;
  }

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = doc.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  doc.body.appendChild(anchor);
  anchor.click();
  doc.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  return true;
}
