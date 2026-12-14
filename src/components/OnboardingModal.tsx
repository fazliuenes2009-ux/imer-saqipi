/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  X,
  Wallet,
  Home,
  PieChart,
  PiggyBank,
  Database
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { getTodayISO } from '../utils/formatters';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const {
    loadSampleData,
    resetToCleanData,
    addTransaction,
    setBudget,
    addSavingsGoal,
    updateSettings,
  } = useFinanzio();

  const todayISO = getTodayISO();
  const [step, setStep] = useState<number>(0); // 0 = welcome choice, 1 = income, 2 = fixed, 3 = budgets, 4 = savings

  // Step 1: Income
  const [incomeAmount, setIncomeAmount] = useState('5600');
  const [incomeTitle, setIncomeTitle] = useState('Monatslohn');

  // Step 2: Fixed costs
  const [rentAmount, setRentAmount] = useState('1650');
  const [healthAmount, setHealthAmount] = useState('380');
  const [telecomAmount, setTelecomAmount] = useState('85');

  // Step 3: Budgets
  const [groceriesBudget, setGroceriesBudget] = useState('550');
  const [leisureBudget, setLeisureBudget] = useState('250');

  // Step 4: Savings
  const [goalName, setGoalName] = useState('Notgroschen');
  const [goalTarget, setGoalTarget] = useState('10000');
  const [goalMonthly, setGoalMonthly] = useState('300');

  if (!isOpen) return null;

  const handleFinish = () => {
    updateSettings({ hasCompletedOnboarding: true });
    onClose();
  };

  const handleApplyStep1 = () => {
    const amt = parseFloat(incomeAmount);
    if (!isNaN(amt) && amt > 0) {
      addTransaction({
        title: incomeTitle.trim() || 'Monatslohn',
        amount: amt,
        type: 'income',
        category: 'Lohn und weitere Einnahmen',
        date: todayISO,
        recurrence: 'monthly',
        startDate: todayISO,
        note: 'Im Einstiegs-Assistenten erfasst',
      });
    }
    setStep(2);
  };

  const handleApplyStep2 = () => {
    const rent = parseFloat(rentAmount);
    const health = parseFloat(healthAmount);
    const telecom = parseFloat(telecomAmount);

    if (!isNaN(rent) && rent > 0) {
      addTransaction({
        title: 'Miete & Nebenkosten',
        amount: rent,
        type: 'expense',
        category: 'Miete und Wohnen',
        date: todayISO,
        recurrence: 'monthly',
        startDate: todayISO,
      });
    }
    if (!isNaN(health) && health > 0) {
      addTransaction({
        title: 'Krankenkasse Grundversicherung',
        amount: health,
        type: 'expense',
        category: 'Versicherungen',
        date: todayISO,
        recurrence: 'monthly',
        startDate: todayISO,
      });
    }
    if (!isNaN(telecom) && telecom > 0) {
      addTransaction({
        title: 'Handy & Internet',
        amount: telecom,
        type: 'expense',
        category: 'Handy, Internet und Abos',
        date: todayISO,
        recurrence: 'monthly',
        startDate: todayISO,
      });
    }
    setStep(3);
  };

  const handleApplyStep3 = () => {
    const groc = parseFloat(groceriesBudget);
    const leis = parseFloat(leisureBudget);

    if (!isNaN(groc) && groc > 0) {
      setBudget('Lebensmittel', groc);
    }
    if (!isNaN(leis) && leis > 0) {
      setBudget('Freizeit und Restaurants', leis);
    }
    setStep(4);
  };

  const handleApplyStep4 = () => {
    const target = parseFloat(goalTarget);
    const monthly = parseFloat(goalMonthly);

    if (goalName.trim() && !isNaN(target) && target > 0) {
      const d = new Date();
      d.setFullYear(d.getFullYear() + 2);
      addSavingsGoal({
        name: goalName.trim(),
        targetAmount: target,
        currentAmount: 0,
        targetDate: d.toISOString().split('T')[0],
        plannedMonthlyAmount: isNaN(monthly) ? 0 : monthly,
      });
    }
    handleFinish();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative my-8">
        {/* Close icon */}
        <button
          onClick={handleFinish}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 0: WELCOME & CHOICE */}
        {step === 0 && (
          <div className="space-y-5 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-[#0C3829] text-lime-400 flex items-center justify-center font-bold text-2xl mx-auto sm:mx-0 shadow-sm">
              F
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Willkommen bei Finanzio
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Dein Geld. Dein Plan. Deine Freiheit.
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Finanzio hilft dir sofort zu wissen, wie viel Geld du diesen Monat noch frei zur Verfügung hast, welche Rechnungen anstehen und wie du deine Sparziele sicher erreichst.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  loadSampleData();
                  handleFinish();
                }}
                className="p-4 rounded-xl border-2 border-emerald-600/40 bg-emerald-50/50 hover:bg-emerald-50 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#0C3829] mb-1">
                  <Database className="w-4 h-4 text-emerald-700" />
                  <span>Mit Beispieldaten</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Sofort ausprobieren mit Schweizer Miete, Krankenkasse, Lohn & Rechnungen.
                </p>
              </button>

              <button
                onClick={() => {
                  resetToCleanData();
                  setStep(1);
                }}
                className="p-4 rounded-xl border-2 border-slate-200 hover:border-[#0C3829] text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Mit eigenen Daten</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  In 4 kurzen Schritten dein eigenes Budget und deine Fixkosten einrichten.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: INCOME */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Schritt 1 von 4</span>
              <button onClick={() => setStep(2)} className="text-[#0C3829] font-medium hover:underline">
                Überspringen
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-700" />
              <h3 className="font-bold text-slate-900 text-lg">Monatliches Einkommen erfassen</h3>
            </div>
            <p className="text-xs text-slate-500">
              Trage deinen monatlichen Netto-Lohn oder deine regelmässigen Einnahmen ein.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bezeichnung</label>
                <input
                  type="text"
                  value={incomeTitle}
                  onChange={e => setIncomeTitle(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Betrag (CHF pro Monat)</label>
                <input
                  type="number"
                  step="50"
                  value={incomeAmount}
                  onChange={e => setIncomeAmount(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-base font-mono font-bold"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Später ergänzen
              </button>
              <button
                type="button"
                onClick={handleApplyStep1}
                className="px-5 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332]"
              >
                Weiter zu Schritt 2
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: FIXED COSTS */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Schritt 2 von 4</span>
              <button onClick={() => setStep(3)} className="text-[#0C3829] font-medium hover:underline">
                Überspringen
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Home className="w-5 h-5 text-[#0C3829]" />
              <h3 className="font-bold text-slate-900 text-lg">Wichtigste Fixkosten hinzufügen</h3>
            </div>
            <p className="text-xs text-slate-500">
              Diese Beträge werden jeden Monat automatisch für dein frei verfügbares Budget reserviert.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Miete inkl. Nebenkosten (CHF)</label>
                <input
                  type="number"
                  value={rentAmount}
                  onChange={e => setRentAmount(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Krankenkassenprämie (CHF)</label>
                <input
                  type="number"
                  value={healthAmount}
                  onChange={e => setHealthAmount(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Handy & Internet (CHF)</label>
                <input
                  type="number"
                  value={telecomAmount}
                  onChange={e => setTelecomAmount(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Später ergänzen
              </button>
              <button
                type="button"
                onClick={handleApplyStep2}
                className="px-5 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332]"
              >
                Weiter zu Schritt 3
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: BUDGETS */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Schritt 3 von 4</span>
              <button onClick={() => setStep(4)} className="text-[#0C3829] font-medium hover:underline">
                Überspringen
              </button>
            </div>

            <div className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-[#0C3829]" />
              <h3 className="font-bold text-slate-900 text-lg">Monatliche Budgets festlegen</h3>
            </div>
            <p className="text-xs text-slate-500">
              Finanzio warnt dich ab genau 80 % Verbrauch, damit du dein Budget nicht überschreitest.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lebensmittelbudget (CHF pro Monat)</label>
                <input
                  type="number"
                  value={groceriesBudget}
                  onChange={e => setGroceriesBudget(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Freizeit & Restaurants (CHF pro Monat)</label>
                <input
                  type="number"
                  value={leisureBudget}
                  onChange={e => setLeisureBudget(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Später ergänzen
              </button>
              <button
                type="button"
                onClick={handleApplyStep3}
                className="px-5 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332]"
              >
                Weiter zu Schritt 4
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: SAVINGS GOAL */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Schritt 4 von 4</span>
              <button onClick={handleFinish} className="text-[#0C3829] font-medium hover:underline">
                Überspringen
              </button>
            </div>

            <div className="flex items-center gap-2">
              <PiggyBank className="w-5 h-5 text-emerald-700" />
              <h3 className="font-bold text-slate-900 text-lg">Erstes Sparziel erstellen (optional)</h3>
            </div>
            <p className="text-xs text-slate-500">
              Ein Notgroschen oder Traumurlaub: Finanzio berechnet, ob deine monatliche Sparrate reicht.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Name des Ziels</label>
                <input
                  type="text"
                  value={goalName}
                  onChange={e => setGoalName(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Zielbetrag (CHF)</label>
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={e => setGoalTarget(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monatliche Sparrate (CHF)</label>
                  <input
                    type="number"
                    value={goalMonthly}
                    onChange={e => setGoalMonthly(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleFinish}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Jetzt überspringen
              </button>
              <button
                type="button"
                onClick={handleApplyStep4}
                className="px-5 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332]"
              >
                Einrichtung abschliessen
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
