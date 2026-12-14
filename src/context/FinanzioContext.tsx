/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import {
  Transaction,
  Bill,
  CategoryBudget,
  AnnualReserve,
  SavingsGoal,
  ShoppingItem,
  MealDay,
  PantryItem,
  AppSettings,
  AppTip
} from '../types';
import { getInitialSampleData, getCleanEmptyData } from '../data/sampleData';
import { DEFAULT_CATEGORIES } from '../data/categories';
import {
  doesTransactionApplyToMonth,
  getMonthlyEffectiveAmount,
  roundToRappen,
  daysBetween,
  getTodayISO
} from '../utils/formatters';

const STORAGE_KEY = 'finanzio_app_state_v1';

export interface BudgetStatus {
  category: string;
  budget: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'normal' | 'warning' | 'reached' | 'exceeded';
  overspent: number;
}

export interface MonthSummary {
  year: number;
  month: number; // 1-12
  totalIncome: number;
  actualExpenses: number;
  pendingBills: number;
  pendingFixedCosts: number;
  totalPendingCommitments: number;
  plannedSavings: number;
  plannedReserves: number;
  totalPlannedSavingsAndReserves: number;
  freeBudget: number;
  actualAccountBalance: number;
}

interface FinanzioContextType {
  // Navigation / Selection
  selectedYear: number;
  selectedMonth: number;
  setSelectedYear: (y: number) => void;
  setSelectedMonth: (m: number) => void;
  nextMonth: () => void;
  prevMonth: () => void;
  jumpToCurrentMonth: () => void;
  isDemoSession: boolean;

  // Data
  transactions: Transaction[];
  bills: Bill[];
  budgets: CategoryBudget[];
  reserves: AnnualReserve[];
  savingsGoals: SavingsGoal[];
  shoppingItems: ShoppingItem[];
  mealPlans: MealDay[];
  pantryItems: PantryItem[];
  settings: AppSettings;
  customCategories: string[];
  allCategories: string[];

  // Computed state
  monthSummary: MonthSummary;
  budgetStatuses: BudgetStatus[];
  ruleBasedTips: AppTip[];
  activeRemindersCount: number;

  // CRUD & Operations
  addTransaction: (tx: Omit<Transaction, 'id'>) => string;
  updateTransaction: (id: string, updates: Partial<Transaction>, scope?: 'this' | 'future') => void;
  deleteTransaction: (id: string) => void;

  addBill: (bill: Omit<Bill, 'id'>) => string;
  updateBill: (id: string, updates: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  markBillAsPaid: (billId: string, options: { createExpense: boolean; paymentDate: string; linkExistingTxId?: string; coveredByReserveId?: string }) => void;

  setBudget: (category: string, monthlyBudget: number) => void;
  deleteBudget: (category: string) => void;

  addReserve: (res: Omit<AnnualReserve, 'id'>) => string;
  updateReserve: (id: string, updates: Partial<AnnualReserve>) => void;
  deleteReserve: (id: string) => void;

  addSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => string;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  deleteSavingsGoal: (id: string) => void;
  depositToSavingsGoal: (goalId: string, amount: number, date: string, note?: string) => void;

  addShoppingItem: (item: Omit<ShoppingItem, 'id'>) => void;
  toggleShoppingItem: (id: string) => void;
  updateShoppingItem: (id: string, updates: Partial<ShoppingItem>) => void;
  deleteShoppingItem: (id: string) => void;
  clearCompletedShoppingItems: () => void;
  commitShoppingListAsExpense: (actualAmount: number, date: string, note?: string) => void;

  updateMealPlanDay: (dayShort: MealDay['dayShort'], updates: Partial<MealDay>) => void;
  addPantryItem: (item: Omit<PantryItem, 'id'>) => void;
  updatePantryItem: (id: string, updates: Partial<PantryItem>) => void;
  deletePantryItem: (id: string) => void;

  addCustomCategory: (categoryName: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;

  dismissTip: (tipId: string) => void;
  resetDismissedTips: () => void;

  loadSampleData: () => void;
  resetToCleanData: () => void;
  exportBackupJSON: () => string;
  importBackupJSON: (jsonString: string) => { success: boolean; error?: string };
}

const FinanzioContext = createContext<FinanzioContextType | null>(null);

export const FinanzioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth() + 1);

  // Core application state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [reserves, setReserves] = useState<AnnualReserve[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [mealPlans, setMealPlans] = useState<MealDay[]>([]);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() => getInitialSampleData().settings);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [dismissedTipIds, setDismissedTipIds] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const lastSubmissionRef = useRef<{ key: string; ts: number } | null>(null);

  const isDemoSession = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const path = window.location.pathname.replace(/\/+$/, '');
    return params.get('demo') === '1' || path === '/demo';
  }, []);

  // Initialize from LocalStorage or Load Default Sample Data (always start fresh in ?demo=1 mode)
  useEffect(() => {
    if (!isDemoSession) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.transactions && parsed.bills) {
            setTransactions(parsed.transactions || []);
            setBills(parsed.bills || []);
            setBudgets(parsed.budgets || []);
            setReserves(parsed.reserves || []);
            setSavingsGoals(parsed.savingsGoals || []);
            setShoppingItems(parsed.shoppingItems || []);
            setMealPlans(parsed.mealPlans || []);
            setPantryItems(parsed.pantryItems || []);
            setSettings(parsed.settings || getInitialSampleData().settings);
            setCustomCategories(parsed.customCategories || []);
            setDismissedTipIds(parsed.dismissedTipIds || []);
            setIsLoaded(true);
            return;
          }
        }
      } catch (e) {
        console.warn('Could not parse stored Finanzio data, defaulting to sample data', e);
      }
    }

    // Default to clean sample data on first load
    const initial = getInitialSampleData();
    setTransactions(initial.transactions);
    setBills(initial.bills);
    setBudgets(initial.budgets);
    setReserves(initial.reserves);
    setSavingsGoals(initial.savingsGoals);
    setShoppingItems(initial.shoppingItems);
    setMealPlans(initial.mealPlans);
    setPantryItems(initial.pantryItems);
    setSettings(initial.settings);
    setCustomCategories([]);
    setDismissedTipIds([]);
    setIsLoaded(true);
  }, []);

  // Save to LocalStorage on state changes (skip in ?demo=1 mode so demo visits stay isolated)
  useEffect(() => {
    if (!isLoaded || isDemoSession) return;
    try {
      const payload = {
        transactions,
        bills,
        budgets,
        reserves,
        savingsGoals,
        shoppingItems,
        mealPlans,
        pantryItems,
        settings,
        customCategories,
        dismissedTipIds,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [
    transactions,
    bills,
    budgets,
    reserves,
    savingsGoals,
    shoppingItems,
    mealPlans,
    pantryItems,
    settings,
    customCategories,
    dismissedTipIds,
    isLoaded,
    isDemoSession
  ]);

  // All combined categories
  const allCategories = useMemo(() => {
    const defaultList = DEFAULT_CATEGORIES.map(c => c.name);
    const set = new Set([...defaultList, ...customCategories]);
    return Array.from(set);
  }, [customCategories]);

  // Navigation handlers
  const nextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedYear(y => y + 1);
      setSelectedMonth(1);
    } else {
      setSelectedMonth(m => m + 1);
    }
  };

  const prevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedYear(y => y - 1);
      setSelectedMonth(12);
    } else {
      setSelectedMonth(m => m - 1);
    }
  };

  const jumpToCurrentMonth = () => {
    const now = new Date();
    setSelectedYear(now.getFullYear());
    setSelectedMonth(now.getMonth() + 1);
  };

  // Detailed month calculations
  const monthSummary = useMemo<MonthSummary>(() => {
    let totalIncome = 0;
    let actualExpenses = 0;

    // 1. Transactions applying to this month
    transactions.forEach(tx => {
      if (tx.isTransferToSavings) {
        // Savings transfers are handled under planned savings, not normal expenses
        return;
      }

      if (tx.type === 'income') {
        const eff = getMonthlyEffectiveAmount(tx, selectedYear, selectedMonth);
        totalIncome += eff;
      } else if (tx.type === 'expense') {
        if (tx.recurrence === 'none') {
          // Check if it belongs strictly to this month
          const [y, m] = tx.date.split('-').map(Number);
          if (y === selectedYear && m === selectedMonth) {
            actualExpenses += tx.amount;
          }
        } else {
          // Recurring expense
          const eff = getMonthlyEffectiveAmount(tx, selectedYear, selectedMonth);
          actualExpenses += eff;
        }
      }
    });

    // 2. Pending commitments (Offene Rechnungen im Monat)
    // Bills that are open and have dueDate in the selected month (or are overdue prior to or in this month)
    let pendingBills = 0;
    const targetYM = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

    bills.forEach(b => {
      if (b.status === 'open' && !b.linkedTransactionId) {
        const dueYM = b.dueDate.substring(0, 7);
        // If bill is due in this month, or was due earlier and is still open (unpaid debt!)
        if (dueYM === targetYM || dueYM < targetYM) {
          // Only count if not already backed by a linked transaction
          const hasLinkedTx = transactions.some(tx => tx.linkedBillId === b.id);
          if (!hasLinkedTx) {
            pendingBills += b.amount;
          }
        }
      }
    });

    // 3. Planned Savings & Annual Reserves
    // Sum of planned monthly contributions across active savings goals
    const plannedSavings = savingsGoals.reduce((sum, g) => sum + (g.plannedMonthlyAmount || 0), 0);

    // Sum of monthly rates across annual reserves
    const plannedReserves = reserves.reduce((sum, r) => sum + (r.monthlyRate || 0), 0);

    const totalPlannedSavingsAndReserves = roundToRappen(plannedSavings + plannedReserves);
    const totalPendingCommitments = roundToRappen(pendingBills);
    
    // Free Budget Calculation Formula:
    // Frei = Gesamteinnahmen - tatsächliche Ausgaben - offene Rechnungen/Verpflichtungen - geplante Sparbeträge/Rücklagen
    const freeBudget = roundToRappen(
      totalIncome - actualExpenses - totalPendingCommitments - totalPlannedSavingsAndReserves
    );

    // Actual Account Balance (all-time realized cash flow: all income booked minus all expenses booked up to today)
    const todayISO = getTodayISO();
    let realizedIncome = 0;
    let realizedExpenses = 0;
    transactions.forEach(tx => {
      if (tx.date <= todayISO && !tx.isTransferToSavings) {
        if (tx.type === 'income') realizedIncome += tx.amount;
        if (tx.type === 'expense') realizedExpenses += tx.amount;
      }
    });
    const actualAccountBalance = roundToRappen(realizedIncome - realizedExpenses);

    return {
      year: selectedYear,
      month: selectedMonth,
      totalIncome: roundToRappen(totalIncome),
      actualExpenses: roundToRappen(actualExpenses),
      pendingBills: roundToRappen(pendingBills),
      pendingFixedCosts: 0,
      totalPendingCommitments,
      plannedSavings: roundToRappen(plannedSavings),
      plannedReserves: roundToRappen(plannedReserves),
      totalPlannedSavingsAndReserves,
      freeBudget,
      actualAccountBalance,
    };
  }, [transactions, bills, reserves, savingsGoals, selectedYear, selectedMonth]);

  // Category Budget Statuses for the selected month
  const budgetStatuses = useMemo<BudgetStatus[]>(() => {
    // Collect spent amount per category in selected month
    const spentByCategory: Record<string, number> = {};

    transactions.forEach(tx => {
      if (tx.type === 'expense' && !tx.isTransferToSavings) {
        if (doesTransactionApplyToMonth(tx, selectedYear, selectedMonth)) {
          const amt = getMonthlyEffectiveAmount(tx, selectedYear, selectedMonth);
          spentByCategory[tx.category] = (spentByCategory[tx.category] || 0) + amt;
        }
      }
    });

    // Also include open bills in this month for their category so user sees upcoming commitment impact
    // Guard against double-counting if already linked to a transaction
    const targetYM = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
    bills.forEach(b => {
      if (b.status === 'open' && !b.linkedTransactionId && b.dueDate.startsWith(targetYM)) {
        const hasLinkedTx = transactions.some(tx => tx.linkedBillId === b.id);
        if (!hasLinkedTx) {
          spentByCategory[b.category] = (spentByCategory[b.category] || 0) + b.amount;
        }
      }
    });

    return budgets.map(b => {
      const budget = b.monthlyBudget;
      const spent = roundToRappen(spentByCategory[b.category] || 0);
      const remaining = roundToRappen(budget - spent);

      // Exact integer Rappen arithmetic prevents rounding 79.6% up to 80% or 100.2% down to 100%
      const spentRappen = Math.round(spent * 100);
      const budgetRappen = Math.round(budget * 100);
      const exactPercent = budgetRappen > 0 ? (spentRappen / budgetRappen) * 100 : 0;

      let percentage = budgetRappen > 0 ? Math.round(exactPercent) : 0;
      if (budgetRappen > 0 && spentRappen * 100 < budgetRappen * 80 && percentage >= 80) {
        percentage = 79;
      } else if (budgetRappen > 0 && spentRappen < budgetRappen && percentage >= 100) {
        percentage = 99;
      } else if (budgetRappen > 0 && spentRappen > budgetRappen && percentage <= 100) {
        percentage = 101;
      }

      let status: BudgetStatus['status'] = 'normal';
      let overspent = 0;

      if (budgetRappen > 0 && spentRappen > budgetRappen) {
        status = 'exceeded';
        overspent = roundToRappen(spent - budget);
      } else if (budgetRappen > 0 && spentRappen === budgetRappen) {
        status = 'reached';
      } else if (budgetRappen > 0 && spentRappen * 100 >= budgetRappen * 80) {
        status = 'warning';
      }

      return {
        category: b.category,
        budget,
        spent,
        remaining,
        percentage,
        status,
        overspent,
      };
    });
  }, [budgets, transactions, bills, selectedYear, selectedMonth]);

  // Rule-based Tips and Recommendations
  const ruleBasedTips = useMemo<AppTip[]>(() => {
    const tips: AppTip[] = [];
    const todayISO = getTodayISO();

    // 1. Check for 80% or exceeded budget rules
    budgetStatuses.forEach(b => {
      if (b.status === 'warning') {
        tips.push({
          id: `tip-budget-80-${b.category}`,
          title: `Budgetwarnung: ${b.category} bei ${b.percentage}%`,
          whatDetected: `Du hast ${b.percentage}% deines Monatsbudgets für ${b.category} aufgebraucht.`,
          basedOn: `Monatsbudget: CHF ${b.budget.toFixed(2)}, aktuell beansprucht: CHF ${b.spent.toFixed(2)}. Verbleibend: CHF ${b.remaining.toFixed(2)}.`,
          actionRecommendation: `Plane deine weiteren Ausgaben in dieser Kategorie bis Monatsende bewusst ein, um das Budget nicht zu überziehen.`,
          actionLabel: `Budget ansehen`,
          actionTab: `budgets`,
          type: 'warning',
        });
      } else if (b.status === 'exceeded') {
        tips.push({
          id: `tip-budget-exceeded-${b.category}`,
          title: `Budget überschritten: ${b.category}`,
          whatDetected: `Das Budget für ${b.category} wurde um CHF ${b.overspent.toFixed(2)} (${b.percentage}%) überschritten.`,
          basedOn: `Geplantes Budget: CHF ${b.budget.toFixed(2)}, tatsächliche Ausgaben: CHF ${b.spent.toFixed(2)}.`,
          actionRecommendation: `Prüfe, ob du Einsparungen bei anderen flexiblen Kategorien (z.B. Freizeit) vornehmen oder das Budget anpassen möchtest.`,
          actionLabel: `Kategorie analysieren`,
          actionTab: `transactions`,
          type: 'warning',
        });
      }
    });

    // 2. Overdue bills
    const overdueBills = bills.filter(b => b.status === 'open' && b.dueDate < todayISO);
    if (overdueBills.length > 0) {
      const sumOverdue = overdueBills.reduce((s, b) => s + b.amount, 0);
      tips.push({
        id: 'tip-overdue-bills',
        title: `${overdueBills.length} überfällige Rechnung(en) entdeckt`,
        whatDetected: `Es gibt ${overdueBills.length} offene Rechnung(en), deren Fälligkeitsdatum bereits überschritten ist.`,
        basedOn: `Gesamtsumme der überfälligen Rechnungen: CHF ${sumOverdue.toFixed(2)}. Älteste Rechnung fällig am ${overdueBills[0].dueDate}.`,
        actionRecommendation: `Begleiche oder prüfe diese Rechnungen zeitnah, um Mahngebühren zu vermeiden.`,
        actionLabel: `Rechnungen prüfen`,
        actionTab: `bills`,
        type: 'warning',
      });
    }

    // 3. Open bills due this month
    const targetYM = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
    const openMonthBills = bills.filter(b => b.status === 'open' && b.dueDate.startsWith(targetYM));
    if (openMonthBills.length > 0) {
      const sumMonth = openMonthBills.reduce((s, b) => s + b.amount, 0);
      tips.push({
        id: 'tip-open-month-bills',
        title: `${openMonthBills.length} noch offene Rechnung(en) im Monat`,
        whatDetected: `In diesem Monat stehen noch ${openMonthBills.length} Rechnung(en) über insgesamt CHF ${sumMonth.toFixed(2)} zur Zahlung an.`,
        basedOn: `Diese Beträge sind in deinem frei verfügbaren Planbudget bereits reserviert, damit du am Monatsende nicht überrascht wirst.`,
        actionRecommendation: `Behalte die Fälligkeiten im Auge und markiere bezahlte Rechnungen als erledigt.`,
        actionLabel: `Zu den Rechnungen`,
        actionTab: `bills`,
        type: 'info',
      });
    }

    // 4. Subscriptions / Abos Optimization Tip
    const subscriptionTxs = transactions.filter(
      t => t.type === 'expense' && t.category === 'Handy, Internet und Abos' && t.recurrence !== 'none'
    );
    if (subscriptionTxs.length > 0) {
      const monthlyTotal = subscriptionTxs.reduce((sum, t) => sum + t.amount, 0);
      tips.push({
        id: 'tip-recurring-subscriptions',
        title: `Abo-Übersicht: CHF ${monthlyTotal.toFixed(2)} monatlich`,
        whatDetected: `Du hast ${subscriptionTxs.length} wiederkehrende Abonnemente erfasst.`,
        basedOn: `Erfasste Dienste: ${subscriptionTxs.map(t => t.title).join(', ')}. Monatliche Kosten: CHF ${monthlyTotal.toFixed(2)} (entspricht CHF ${(monthlyTotal * 12).toFixed(2)} pro Jahr).`,
        actionRecommendation: `Prüfe regelmässig, welche Dienste du aktiv nutzt. Oft lassen sich ungenutzte Streaming- oder Fitnessabos pausieren oder kündigen.`,
        actionLabel: `Buchungen filtern`,
        actionTab: `transactions`,
        type: 'saving_tip',
      });
    }

    // 5. Savings Goals Progress & Feasibility Tip
    savingsGoals.forEach(g => {
      const remaining = g.targetAmount - g.currentAmount;
      if (remaining > 0 && g.targetDate) {
        const today = new Date();
        const target = new Date(g.targetDate);
        const monthsDiff = Math.max(1, (target.getFullYear() - today.getFullYear()) * 12 + (target.getMonth() - today.getMonth()));
        const neededPerMonth = roundToRappen(remaining / monthsDiff);

        if (g.plannedMonthlyAmount < neededPerMonth) {
          tips.push({
            id: `tip-goal-gap-${g.id}`,
            title: `Sparziel «${g.name}»: Sparrate prüfen`,
            whatDetected: `Bei deiner aktuellen Sparrate von CHF ${g.plannedMonthlyAmount.toFixed(2)}/Mt. fehlt bis zum Zieldatum ein Teilbetrag.`,
            basedOn: `Fehlender Betrag: CHF ${remaining.toFixed(2)}. Verbleibende Zeit: ${monthsDiff} Monate. Benötigte monatliche Sparrate: CHF ${neededPerMonth.toFixed(2)}.`,
            actionRecommendation: `Erhöhe die monatliche Sparrate um CHF ${(neededPerMonth - g.plannedMonthlyAmount).toFixed(2)} oder passe das Zieldatum an.`,
            actionLabel: `Sparziel bearbeiten`,
            actionTab: `savings`,
            type: 'info',
          });
        }
      }
    });

    // 6. Annual Reserves Protection
    if (reserves.length > 0) {
      const annualSum = reserves.reduce((s, r) => s + r.totalAnnualAmount, 0);
      const monthlyRate = reserves.reduce((s, r) => s + r.monthlyRate, 0);
      tips.push({
        id: 'tip-annual-reserves',
        title: `Jahresrücklagen schützen vor Überraschungen`,
        whatDetected: `Du legst jeden Monat CHF ${monthlyRate.toFixed(2)} für Jahresrechnungen (Serafe, Steuern etc.) zurück.`,
        basedOn: `Jährliche Verpflichtungen von total CHF ${annualSum.toFixed(2)} werden in 12 gleichmässige Monatsraten aufgeteilt.`,
        actionRecommendation: `Finanzio zieht diese Rücklagen automatisch vom frei verfügbaren Budget ab. So entsteht bei Fälligkeit kein Loch in der Haushaltskasse.`,
        actionLabel: `Rücklagen ansehen`,
        actionTab: `budgets`,
        type: 'saving_tip',
      });
    }

    // Filter out dismissed tips
    return tips.filter(t => !dismissedTipIds.includes(t.id));
  }, [budgetStatuses, bills, transactions, savingsGoals, reserves, selectedYear, selectedMonth, dismissedTipIds]);

  // Active reminders count
  const activeRemindersCount = useMemo(() => {
    const todayISO = getTodayISO();
    const overdue = bills.filter(b => b.status === 'open' && b.dueDate < todayISO).length;
    const dueSoon = bills.filter(b => {
      if (b.status !== 'open') return false;
      const days = daysBetween(todayISO, b.dueDate);
      return days >= 0 && days <= 5;
    }).length;
    const warningBudgets = budgetStatuses.filter(b => b.status === 'warning' || b.status === 'exceeded').length;
    return overdue + dueSoon + warningBudgets;
  }, [bills, budgetStatuses]);

  // Operations: Transactions (with rapid double-click guard)
  const addTransaction = (txData: Omit<Transaction, 'id'>): string => {
    const rounded = roundToRappen(txData.amount);
    const dedupKey = `tx|${txData.type}|${txData.title.trim().toLowerCase()}|${rounded}|${txData.date}|${txData.category}`;
    const now = Date.now();
    if (!txData.linkedBillId && lastSubmissionRef.current && lastSubmissionRef.current.key === dedupKey && now - lastSubmissionRef.current.ts < 1200) {
      return '';
    }
    lastSubmissionRef.current = { key: dedupKey, ts: now };

    const id = `tx-${now}-${Math.random().toString(36).substr(2, 6)}`;
    const newTx: Transaction = {
      ...txData,
      id,
      amount: rounded,
    };
    setTransactions(prev => [newTx, ...prev]);
    return id;
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>, scope: 'this' | 'future' = 'this') => {
    setTransactions(prev => {
      const target = prev.find(t => t.id === id);
      if (!target) return prev;

      if (scope === 'future' && target.recurrence !== 'none') {
        // If recurring and user chose "diesen und zukünftige", update definition
        return prev.map(t => (t.id === id ? { ...t, ...updates, amount: updates.amount !== undefined ? roundToRappen(updates.amount) : t.amount } : t));
      }

      return prev.map(t => (t.id === id ? { ...t, ...updates, amount: updates.amount !== undefined ? roundToRappen(updates.amount) : t.amount } : t));
    });
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    setBills(prev =>
      prev.map(b => (b.linkedTransactionId === id ? { ...b, linkedTransactionId: undefined } : b))
    );
  };

  // Operations: Bills (with rapid double-click guard)
  const addBill = (billData: Omit<Bill, 'id'>): string => {
    const rounded = roundToRappen(billData.amount);
    const dedupKey = `bill|${billData.issuer.trim().toLowerCase()}|${rounded}|${billData.dueDate}|${(billData.invoiceNumber || '').trim().toLowerCase()}`;
    const now = Date.now();
    if (lastSubmissionRef.current && lastSubmissionRef.current.key === dedupKey && now - lastSubmissionRef.current.ts < 1200) {
      return '';
    }
    lastSubmissionRef.current = { key: dedupKey, ts: now };

    const id = `bill-${now}-${Math.random().toString(36).substr(2, 6)}`;
    const newBill: Bill = {
      ...billData,
      id,
      amount: rounded,
    };
    setBills(prev => [newBill, ...prev]);
    return id;
  };

  const updateBill = (id: string, updates: Partial<Bill>) => {
    setBills(prev => prev.map(b => (b.id === id ? { ...b, ...updates, amount: updates.amount !== undefined ? roundToRappen(updates.amount) : b.amount } : b)));
  };

  const deleteBill = (id: string) => {
    setBills(prev => prev.filter(b => b.id !== id));
  };

  const markBillAsPaid = (
    billId: string,
    options: { createExpense: boolean; paymentDate: string; linkExistingTxId?: string; coveredByReserveId?: string }
  ) => {
    const bill = bills.find(b => b.id === billId);
    if (!bill) return;

    // Idempotency guard: prevent double booking if bill is already paid or linked
    const existingLinkedTx = transactions.find(
      tx => tx.id === bill.linkedTransactionId || tx.linkedBillId === bill.id
    );

    let linkedTxId = options.linkExistingTxId || existingLinkedTx?.id;

    // If covering via an annual reserve, deduct accumulated reserve so bill + reserve are never subtracted twice
    let amountToBook = bill.amount;
    if (options.coveredByReserveId && bill.status === 'open') {
      const reserve = reserves.find(r => r.id === options.coveredByReserveId);
      if (reserve && reserve.accumulatedAmount > 0) {
        const covered = Math.min(reserve.accumulatedAmount, bill.amount);
        amountToBook = roundToRappen(Math.max(0, bill.amount - covered));
        setReserves(prev =>
          prev.map(r =>
            r.id === reserve.id
              ? { ...r, accumulatedAmount: roundToRappen(Math.max(0, r.accumulatedAmount - covered)) }
              : r
          )
        );
      }
    }

    if (options.linkExistingTxId) {
      // Bidirectionally link existing transaction so it cannot be linked to another bill
      setTransactions(prev =>
        prev.map(tx => (tx.id === options.linkExistingTxId ? { ...tx, linkedBillId: bill.id } : tx))
      );
    } else if (options.createExpense && !linkedTxId && bill.status === 'open' && amountToBook > 0) {
      // Create a linked expense transaction so it is accounted for exactly once
      linkedTxId = addTransaction({
        title: `Rechnung: ${bill.issuer}`,
        amount: amountToBook,
        type: 'expense',
        category: bill.category,
        date: options.paymentDate,
        recurrence: 'none',
        startDate: options.paymentDate,
        linkedBillId: bill.id,
        note: options.coveredByReserveId
          ? `Restbetrag nach Abzug der Jahresrücklage (Rechnung total ${bill.amount.toFixed(2)} CHF)`
          : bill.note
          ? `Zahlung Rechnung #${bill.invoiceNumber || ''} - ${bill.note}`
          : `Zahlung Rechnung #${bill.invoiceNumber || ''}`,
      });
    }

    setBills(prev =>
      prev.map(b =>
        b.id === billId
          ? {
              ...b,
              status: 'paid',
              paidDate: options.paymentDate,
              linkedTransactionId: linkedTxId || b.linkedTransactionId,
            }
          : b
      )
    );
  };

  // Operations: Budgets
  const setBudget = (category: string, monthlyBudget: number) => {
    const budgetVal = roundToRappen(monthlyBudget);
    setBudgets(prev => {
      const idx = prev.findIndex(b => b.category === category);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { category, monthlyBudget: budgetVal };
        return copy;
      }
      return [...prev, { category, monthlyBudget: budgetVal }];
    });
  };

  const deleteBudget = (category: string) => {
    setBudgets(prev => prev.filter(b => b.category !== category));
  };

  // Operations: Annual Reserves
  const addReserve = (resData: Omit<AnnualReserve, 'id'>): string => {
    const id = `res-${Date.now()}`;
    const monthlyRate = roundToRappen(resData.totalAnnualAmount / 12);
    const newRes: AnnualReserve = {
      ...resData,
      id,
      monthlyRate,
      totalAnnualAmount: roundToRappen(resData.totalAnnualAmount),
    };
    setReserves(prev => [...prev, newRes]);
    return id;
  };

  const updateReserve = (id: string, updates: Partial<AnnualReserve>) => {
    setReserves(prev =>
      prev.map(r => {
        if (r.id !== id) return r;
        const total = updates.totalAnnualAmount !== undefined ? roundToRappen(updates.totalAnnualAmount) : r.totalAnnualAmount;
        const monthlyRate = roundToRappen(total / 12);
        return { ...r, ...updates, totalAnnualAmount: total, monthlyRate };
      })
    );
  };

  const deleteReserve = (id: string) => {
    setReserves(prev => prev.filter(r => r.id !== id));
  };

  // Operations: Savings Goals
  const addSavingsGoal = (goalData: Omit<SavingsGoal, 'id'>): string => {
    const id = `goal-${Date.now()}`;
    const newGoal: SavingsGoal = {
      ...goalData,
      id,
      targetAmount: roundToRappen(goalData.targetAmount),
      currentAmount: roundToRappen(goalData.currentAmount || 0),
      plannedMonthlyAmount: roundToRappen(goalData.plannedMonthlyAmount || 0),
    };
    setSavingsGoals(prev => [...prev, newGoal]);
    return id;
  };

  const updateSavingsGoal = (id: string, updates: Partial<SavingsGoal>) => {
    setSavingsGoals(prev =>
      prev.map(g => (g.id === id ? { ...g, ...updates } : g))
    );
  };

  const deleteSavingsGoal = (id: string) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== id));
  };

  const depositToSavingsGoal = (goalId: string, amount: number, date: string, note?: string) => {
    const amt = roundToRappen(amount);
    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return;

    // Update goal amount
    setSavingsGoals(prev =>
      prev.map(g => (g.id === goalId ? { ...g, currentAmount: roundToRappen(g.currentAmount + amt) } : g))
    );

    // Book as separate savings transfer so it is not double counted as consumption
    addTransaction({
      title: `Spartransfer: ${goal.name}`,
      amount: amt,
      type: 'expense',
      category: 'Sonstiges',
      date,
      recurrence: 'none',
      startDate: date,
      isTransferToSavings: true,
      targetSavingsGoalId: goalId,
      note: note || `Einzahlung auf Sparziel «${goal.name}»`,
    });
  };

  // Operations: Shopping List
  const addShoppingItem = (itemData: Omit<ShoppingItem, 'id'>) => {
    const id = `shop-${Date.now()}`;
    setShoppingItems(prev => [...prev, { ...itemData, id, estimatedPrice: roundToRappen(itemData.estimatedPrice) }]);
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingItems(prev =>
      prev.map(item => (item.id === id ? { ...item, isCompleted: !item.isCompleted } : item))
    );
  };

  const updateShoppingItem = (id: string, updates: Partial<ShoppingItem>) => {
    setShoppingItems(prev =>
      prev.map(item => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteShoppingItem = (id: string) => {
    setShoppingItems(prev => prev.filter(item => item.id !== id));
  };

  const clearCompletedShoppingItems = () => {
    setShoppingItems(prev => prev.filter(item => !item.isCompleted));
  };

  const commitShoppingListAsExpense = (actualAmount: number, date: string, note?: string) => {
    const amt = roundToRappen(actualAmount);
    const hasUnbookedItems = shoppingItems.some(item => !item.isBooked);
    if (!hasUnbookedItems || amt <= 0) return;

    const now = Date.now();
    const dedupKey = `shop|${amt}|${date}`;
    if (lastSubmissionRef.current && lastSubmissionRef.current.key === dedupKey && now - lastSubmissionRef.current.ts < 1200) {
      return;
    }
    lastSubmissionRef.current = { key: dedupKey, ts: now };

    // Add transaction to 'Lebensmittel'
    addTransaction({
      title: 'Einkauf (Wochenbedarf)',
      amount: amt,
      type: 'expense',
      category: 'Lebensmittel',
      subcategory: 'Supermarkt (Migros/Coop/Aldi)',
      date,
      recurrence: 'none',
      startDate: date,
      note: note || 'Aus Einkaufsliste verbucht',
    });

    // Mark all items as completed AND booked so they cannot be booked a second time
    setShoppingItems(prev => prev.map(item => ({ ...item, isCompleted: true, isBooked: true })));
  };

  // Meal Plan & Pantry
  const updateMealPlanDay = (dayShort: MealDay['dayShort'], updates: Partial<MealDay>) => {
    setMealPlans(prev =>
      prev.map(m => (m.dayShort === dayShort ? { ...m, ...updates } : m))
    );
  };

  const addPantryItem = (item: Omit<PantryItem, 'id'>) => {
    const id = `pantry-${Date.now()}`;
    setPantryItems(prev => [...prev, { ...item, id }]);
  };

  const updatePantryItem = (id: string, updates: Partial<PantryItem>) => {
    setPantryItems(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deletePantryItem = (id: string) => {
    setPantryItems(prev => prev.filter(p => p.id !== id));
  };

  // Categories & Settings
  const addCustomCategory = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (!customCategories.includes(clean)) {
      setCustomCategories(prev => [...prev, clean]);
    }
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  // Tips dismiss
  const dismissTip = (tipId: string) => {
    setDismissedTipIds(prev => [...prev, tipId]);
  };

  const resetDismissedTips = () => {
    setDismissedTipIds([]);
  };

  // Reset & Sample data
  const loadSampleData = () => {
    const sample = getInitialSampleData();
    setTransactions(sample.transactions);
    setBills(sample.bills);
    setBudgets(sample.budgets);
    setReserves(sample.reserves);
    setSavingsGoals(sample.savingsGoals);
    setShoppingItems(sample.shoppingItems);
    setMealPlans(sample.mealPlans);
    setPantryItems(sample.pantryItems);
    setSettings(sample.settings);
    setCustomCategories([]);
    setDismissedTipIds([]);
  };

  const resetToCleanData = () => {
    const clean = getCleanEmptyData();
    setTransactions(clean.transactions);
    setBills(clean.bills);
    setBudgets(clean.budgets);
    setReserves(clean.reserves);
    setSavingsGoals(clean.savingsGoals);
    setShoppingItems(clean.shoppingItems);
    setMealPlans(clean.mealPlans);
    setPantryItems(clean.pantryItems);
    setSettings(clean.settings);
    setCustomCategories([]);
    setDismissedTipIds([]);
  };

  const exportBackupJSON = (): string => {
    const exportObject = {
      version: '1.0.0',
      appName: 'Finanzio',
      exportedAt: new Date().toISOString(),
      transactions,
      bills,
      budgets,
      reserves,
      savingsGoals,
      shoppingItems,
      mealPlans,
      pantryItems,
      settings,
      customCategories,
    };
    return JSON.stringify(exportObject, null, 2);
  };

  const importBackupJSON = (jsonString: string): { success: boolean; error?: string } => {
    try {
      const data = JSON.parse(jsonString);
      if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.bills)) {
        return { success: false, error: 'Ungültiges Dateiformat. Keine gültige Finanzio-Sicherungsdatei.' };
      }

      setTransactions(data.transactions || []);
      setBills(data.bills || []);
      setBudgets(data.budgets || []);
      setReserves(data.reserves || []);
      setSavingsGoals(data.savingsGoals || []);
      setShoppingItems(data.shoppingItems || []);
      setMealPlans(data.mealPlans || []);
      setPantryItems(data.pantryItems || []);
      if (data.settings) setSettings(data.settings);
      if (data.customCategories) setCustomCategories(data.customCategories);
      setDismissedTipIds([]);

      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Fehler beim Parsen der Datei';
      return { success: false, error: msg };
    }
  };

  return (
    <FinanzioContext.Provider
      value={{
        selectedYear,
        selectedMonth,
        setSelectedYear,
        setSelectedMonth,
        nextMonth,
        prevMonth,
        jumpToCurrentMonth,
        isDemoSession,
        transactions,
        bills,
        budgets,
        reserves,
        savingsGoals,
        shoppingItems,
        mealPlans,
        pantryItems,
        settings,
        customCategories,
        allCategories,
        monthSummary,
        budgetStatuses,
        ruleBasedTips,
        activeRemindersCount,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBill,
        updateBill,
        deleteBill,
        markBillAsPaid,
        setBudget,
        deleteBudget,
        addReserve,
        updateReserve,
        deleteReserve,
        addSavingsGoal,
        updateSavingsGoal,
        deleteSavingsGoal,
        depositToSavingsGoal,
        addShoppingItem,
        toggleShoppingItem,
        updateShoppingItem,
        deleteShoppingItem,
        clearCompletedShoppingItems,
        commitShoppingListAsExpense,
        updateMealPlanDay,
        addPantryItem,
        updatePantryItem,
        deletePantryItem,
        addCustomCategory,
        updateSettings,
        dismissTip,
        resetDismissedTips,
        loadSampleData,
        resetToCleanData,
        exportBackupJSON,
        importBackupJSON,
      }}
    >
      {children}
    </FinanzioContext.Provider>
  );
};

export const useFinanzio = () => {
  const context = useContext(FinanzioContext);
  if (!context) {
    throw new Error('useFinanzio must be used within a FinanzioProvider');
  }
  return context;
};
