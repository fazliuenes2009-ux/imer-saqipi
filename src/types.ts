/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'income' | 'expense';

export type Recurrence = 'none' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface Transaction {
  id: string;
  title: string;
  amount: number; // In CHF, positive decimal
  type: TransactionType;
  category: string;
  subcategory?: string;
  date: string; // YYYY-MM-DD
  recurrence: Recurrence;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  note?: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  linkedBillId?: string;
  isTransferToSavings?: boolean;
  targetSavingsGoalId?: string;
  recurrenceGroupId?: string;
  isSampleData?: boolean;
}

export interface Bill {
  id: string;
  issuer: string; // Rechnungssteller
  invoiceNumber?: string;
  amount: number;
  category: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: 'open' | 'paid';
  paidDate?: string;
  linkedTransactionId?: string;
  note?: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  isSampleData?: boolean;
}

export interface CategoryBudget {
  category: string;
  monthlyBudget: number;
}

export interface AnnualReserve {
  id: string;
  title: string;
  totalAnnualAmount: number;
  dueMonth: number; // 1 - 12
  monthlyRate: number; // total / 12
  accumulatedAmount: number;
  category: string;
  note?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  plannedMonthlyAmount: number;
  category?: string;
  note?: string;
  isSampleData?: boolean;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  estimatedPrice: number;
  isCompleted: boolean;
  isBooked?: boolean;
  category: string;
}

export interface MealDay {
  day: string; // 'Montag', 'Dienstag', etc.
  dayShort: 'Mo' | 'Di' | 'Mi' | 'Do' | 'Fr' | 'Sa' | 'So';
  breakfast: string;
  lunch: string;
  dinner: string;
}

export interface PantryItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
}

export interface AppTip {
  id: string;
  title: string;
  whatDetected: string;
  basedOn: string;
  actionRecommendation: string;
  actionLabel?: string;
  actionTab?: string;
  type: 'warning' | 'info' | 'saving_tip' | 'success';
}

export interface AppSettings {
  hasCompletedOnboarding: boolean;
  isUsingSampleData: boolean;
  currency: string;
  weeklyShoppingBudget: number;
  browserNotificationsEnabled: boolean;
  monthlyIncomeTarget: number;
}
