/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Recurrence, Transaction } from '../types';

/**
 * Formats a number as Swiss Francs with apostrophe thousands separator.
 * Example: 1450.5 -> "CHF 1'450.50"
 */
export function formatCHF(amount: number | undefined | null, includePrefix: boolean = true): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return includePrefix ? 'CHF 0.00' : '0.00';
  }
  
  // Work in exact Rappen to avoid floating point bugs
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const rounded = Math.round(absAmount * 100) / 100;
  const parts = rounded.toFixed(2).split('.');
  
  // Format integer part with Swiss apostrophe separator
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  const formatted = `${isNegative ? '-' : ''}${integerPart}.${parts[1]}`;
  
  return includePrefix ? `CHF ${formatted}` : formatted;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into Swiss format (TT.MM.JJJJ).
 */
export function formatDateCH(isoDateString: string | undefined | null): string {
  if (!isoDateString) return '-';
  const parts = isoDateString.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    return `${day}.${month}.${year}`;
  }
  try {
    const d = new Date(isoDateString);
    if (isNaN(d.getTime())) return isoDateString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  } catch {
    return isoDateString;
  }
}

/**
 * Returns the current date in YYYY-MM-DD format.
 */
export function getTodayISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns month names in German.
 */
export const GERMAN_MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
];

/**
 * Rounds a number to exactly two decimal places (Rappen).
 */
export function roundToRappen(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Computes difference in calendar days between two ISO dates (YYYY-MM-DD).
 */
export function daysBetween(dateStrA: string, dateStrB: string): number {
  const [y1, m1, d1] = dateStrA.split('-').map(Number);
  const [y2, m2, d2] = dateStrB.split('-').map(Number);
  const dt1 = new Date(y1, m1 - 1, d1);
  const dt2 = new Date(y2, m2 - 1, d2);
  const diffTime = dt2.getTime() - dt1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Checks if a transaction applies to a given year and month (1-12).
 * Correctly accounts for recurrence patterns.
 */
export function doesTransactionApplyToMonth(
  t: Transaction,
  targetYear: number,
  targetMonth: number // 1 to 12
): boolean {
  const [startYear, startMonth, startDay] = t.startDate.split('-').map(Number);
  const startTotalMonths = startYear * 12 + startMonth;
  const targetTotalMonths = targetYear * 12 + targetMonth;

  if (targetTotalMonths < startTotalMonths) {
    return false;
  }

  if (t.endDate) {
    const [endYear, endMonth] = t.endDate.split('-').map(Number);
    const endTotalMonths = endYear * 12 + endMonth;
    if (targetTotalMonths > endTotalMonths) {
      return false;
    }
  }

  switch (t.recurrence) {
    case 'none': {
      // Non-recurring transaction only applies to its specific date month
      const [y, m] = t.date.split('-').map(Number);
      return y === targetYear && m === targetMonth;
    }
    case 'monthly':
      return true;
    case 'quarterly': {
      const monthDiff = targetTotalMonths - startTotalMonths;
      return monthDiff % 3 === 0;
    }
    case 'yearly': {
      return targetMonth === startMonth;
    }
    case 'weekly': {
      // Weekly recurrence occurs in every active month
      return true;
    }
    default:
      return false;
  }
}

/**
 * Computes the total effective monthly amount for a transaction in a given month.
 * If weekly, converts to monthly equivalent (~4.33 weeks/month) or count of weeks.
 */
export function getMonthlyEffectiveAmount(t: Transaction, year: number, month: number): number {
  if (!doesTransactionApplyToMonth(t, year, month)) {
    return 0;
  }

  if (t.recurrence === 'weekly') {
    // 52 weeks / 12 months = 4.333
    return roundToRappen(t.amount * (52 / 12));
  }

  return t.amount;
}
