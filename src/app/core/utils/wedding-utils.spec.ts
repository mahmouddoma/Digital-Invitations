import { describe, expect, it } from 'vitest';
import { DEFAULT_WEDDING_INVITATION_CONFIG } from '../config/wedding-invitation.config';
import {
  buildMonthCalendar,
  generateWeddingIcsContent,
} from './calendar-ics.util';
import { calculateCountdown, padCountdownUnit } from './countdown.util';

describe('calendar-ics.util', () => {
  it('builds June 2027 with exact weekday alignment (June 1 on Tuesday, June 18 on Friday)', () => {
    const calendar = buildMonthCalendar('2027-06-18T17:00:00+02:00', 0);

    expect(calendar.monthLabel).toBe('June');
    expect(calendar.year).toBe(2027);
    expect(calendar.weddingDay).toBe(18);
    expect(calendar.weekdayLabels[0]).toBe('Sun');
    expect(calendar.weekdayLabels[5]).toBe('Fri');

    // June 1, 2027 is Tuesday -> 2 leading blank cells (Sun, Mon)
    expect(calendar.cells[0].dayNumber).toBeNull();
    expect(calendar.cells[1].dayNumber).toBeNull();
    expect(calendar.cells[2].dayNumber).toBe(1);

    // June 18, 2027 should be at index 2 + 17 = 19 -> column 19 % 7 === 5 (Friday)
    const weddingCellIndex = calendar.cells.findIndex((cell) => cell.isWeddingDay);
    expect(weddingCellIndex).toBe(19);
    expect(weddingCellIndex % 7).toBe(5);
    expect(calendar.cells[weddingCellIndex].dayNumber).toBe(18);
  });

  it('generates a valid RFC 5545 ICS calendar payload with configured duration and UTC timestamps', () => {
    const ics = generateWeddingIcsContent(
      DEFAULT_WEDDING_INVITATION_CONFIG.event,
      DEFAULT_WEDDING_INVITATION_CONFIG.venue,
      new Date('2026-12-15T12:00:00Z'),
    );

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    // 2027-06-18T17:00:00+02:00 === 2027-06-18T15:00:00Z; +6h === 21:00:00Z
    expect(ics).toContain('DTSTART:20270618T150000Z');
    expect(ics).toContain('DTEND:20270618T210000Z');
    expect(ics).toContain('SUMMARY:Wedding of Malak & Ahmed');
    expect(ics).toContain('END:VCALENDAR');
  });
});

describe('countdown.util', () => {
  it('computes accurate positive days, hours, minutes, and seconds', () => {
    const target = Date.parse('2027-06-18T17:00:00+02:00');
    const now = target - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;

    const snap = calculateCountdown(target, now);
    expect(snap).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      isCompleted: false,
    });
    expect(padCountdownUnit(snap.hours)).toBe('03');
  });

  it('never returns negative values and marks completed once event begins', () => {
    const target = Date.parse('2027-06-18T17:00:00+02:00');
    const snap = calculateCountdown(target, target + 5000);

    expect(snap).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isCompleted: true,
    });
  });
});
