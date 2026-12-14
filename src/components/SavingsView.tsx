/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  PiggyBank,
  Plus,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  Edit2,
  Trash2,
  Info
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { formatCHF, formatDateCH, roundToRappen, getTodayISO } from '../utils/formatters';
import { SavingsGoal } from '../types';

export const SavingsView: React.FC = () => {
  const {
    savingsGoals,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    depositToSavingsGoal,
  } = useFinanzio();

  const todayISO = getTodayISO();

  // Create/Edit Goal Modal
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [goalName, setGoalName] = useState('');
  const [goalTargetAmount, setGoalTargetAmount] = useState('');
  const [goalCurrentAmount, setGoalCurrentAmount] = useState('');
  const [goalTargetDate, setGoalTargetDate] = useState('');
  const [goalMonthlyRate, setGoalMonthlyRate] = useState('');
  const [goalNote, setGoalNote] = useState('');

  // Deposit Modal
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositDate, setDepositDate] = useState(todayISO);
  const [depositNote, setDepositNote] = useState('');
  const [deleteConfirmGoal, setDeleteConfirmGoal] = useState<SavingsGoal | null>(null);

  const handleOpenGoalModal = (goal?: SavingsGoal) => {
    if (goal) {
      setEditingGoal(goal);
      setGoalName(goal.name);
      setGoalTargetAmount(goal.targetAmount.toString());
      setGoalCurrentAmount(goal.currentAmount.toString());
      setGoalTargetDate(goal.targetDate);
      setGoalMonthlyRate(goal.plannedMonthlyAmount.toString());
      setGoalNote(goal.note || '');
    } else {
      setEditingGoal(null);
      setGoalName('');
      setGoalTargetAmount('');
      setGoalCurrentAmount('0');
      // Default target date: 1 year from now
      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      setGoalTargetDate(d.toISOString().split('T')[0]);
      setGoalMonthlyRate('');
      setGoalNote('');
    }
    setShowGoalModal(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTargetAmount);
    const current = parseFloat(goalCurrentAmount) || 0;
    const monthly = parseFloat(goalMonthlyRate) || 0;

    if (!goalName.trim() || isNaN(target) || target <= 0) return;

    if (editingGoal) {
      updateSavingsGoal(editingGoal.id, {
        name: goalName.trim(),
        targetAmount: target,
        currentAmount: current,
        targetDate: goalTargetDate,
        plannedMonthlyAmount: monthly,
        note: goalNote.trim(),
      });
    } else {
      addSavingsGoal({
        name: goalName.trim(),
        targetAmount: target,
        currentAmount: current,
        targetDate: goalTargetDate,
        plannedMonthlyAmount: monthly,
        note: goalNote.trim(),
      });
    }

    setShowGoalModal(false);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoal) return;
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;

    depositToSavingsGoal(depositGoal.id, amt, depositDate, depositNote);
    setDepositGoal(null);
    setDepositAmount('');
    setDepositNote('');
  };

  // Aggregated totals
  const totalSaved = savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
  const totalPlannedMonthly = savingsGoals.reduce((s, g) => s + g.plannedMonthlyAmount, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Sparziele
          </h1>
          <p className="text-xs text-slate-500">
            Ziele definieren, Raten planen und Fortschritt verfolgen
          </p>
        </div>

        <button
          onClick={() => handleOpenGoalModal()}
          className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-lime-400" />
          <span>Neues Sparziel</span>
        </button>
      </div>

      {/* Aggregate Overview Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
          <div>
            <span className="text-xs text-slate-400 block mb-1">Bereits angespart:</span>
            <span className="text-2xl font-bold font-mono text-emerald-800 tabular-nums">
              {formatCHF(totalSaved)}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-1">Gesamtes Sparziel:</span>
            <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {formatCHF(totalTarget)}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block mb-1">Geplante Sparrate total:</span>
            <span className="text-2xl font-bold font-mono text-[#0C3829] tabular-nums">
              {formatCHF(totalPlannedMonthly)}/Mt.
            </span>
          </div>
        </div>

        {totalTarget > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 font-medium">
              <span>Gesamtfortschritt aller Sparziele</span>
              <span className="font-mono font-bold text-slate-900">
                {Math.round((totalSaved / totalTarget) * 100)} %
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full"
                style={{ width: `${Math.min(100, Math.round((totalSaved / totalTarget) * 100))}%` }}
              />
            </div>
          </div>
        )}
      </div>


      {/* Savings Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {savingsGoals.map(goal => {
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
          const percentage = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));

          // Feasibility check: months remaining
          const now = new Date();
          const targetD = new Date(goal.targetDate);
          const diffMonths = Math.max(1, (targetD.getFullYear() - now.getFullYear()) * 12 + (targetD.getMonth() - now.getMonth()));
          const mathematicallyNeeded = roundToRappen(remaining / diffMonths);
          const isPlanSufficient = goal.plannedMonthlyAmount >= mathematicallyNeeded;
          const isGoalReached = goal.currentAmount >= goal.targetAmount;

          return (
            <div
              key={goal.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <PiggyBank className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{goal.name}</h3>
                      <span className="text-xs text-slate-500">
                        Zieldatum: {formatDateCH(goal.targetDate)} ({diffMonths} Monate übrig)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenGoalModal(goal)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Bearbeiten"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmGoal(goal)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Löschen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="my-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-emerald-800 font-mono text-sm">{formatCHF(goal.currentAmount)}</span>
                    <span className="text-slate-500 font-mono text-xs">von {formatCHF(goal.targetAmount)} ({percentage} %)</span>
                  </div>

                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isGoalReached ? 'bg-lime-500' : 'bg-[#0C3829]'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                {/* Details list */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Noch fehlender Betrag:</span>
                    <span className="font-mono font-medium">{formatCHF(remaining)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Geplante monatliche Sparrate:</span>
                    <span className="font-mono font-semibold text-[#0C3829]">
                      {formatCHF(goal.plannedMonthlyAmount)}/Mt.
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Rechnerisch nötig bis Zieldatum:</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {formatCHF(mathematicallyNeeded)}/Mt.
                    </span>
                  </div>
                </div>

                {/* Feasibility Check Note */}
                <div className="mt-3 pt-3 border-t border-slate-100">
                  {isGoalReached ? (
                    <div className="p-2.5 rounded-xl bg-lime-50 text-lime-900 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />
                      <span>Glückwunsch! Dieses Sparziel ist vollständig erreicht.</span>
                    </div>
                  ) : isPlanSufficient ? (
                    <div className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Sparplan geht auf: Ziel wird voraussichtlich rechtzeitig erreicht.</span>
                    </div>
                  ) : (
                    <div className="text-xs text-amber-700 flex items-center gap-1.5 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Lücke: Erhöhe die Sparrate um {formatCHF(mathematicallyNeeded - goal.plannedMonthlyAmount)}/Mt. oder verlängere das Zieldatum.
                      </span>
                    </div>
                  )}
                </div>

                {goal.note && (
                  <p className="mt-2 text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg">
                    {goal.note}
                  </p>
                )}
              </div>

              {/* Action Button: Einzahlung verbuchen */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={() => {
                    setDepositGoal(goal);
                    setDepositAmount(goal.plannedMonthlyAmount > 0 ? goal.plannedMonthlyAmount.toString() : '');
                  }}
                  className="w-full sm:w-auto py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4 text-lime-400" />
                  <span>Einzahlung verbuchen</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Goal Edit/Create Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveGoal} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              {editingGoal ? 'Sparziel bearbeiten' : 'Neues Sparziel erstellen'}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Name des Ziels *
              </label>
              <input
                type="text"
                required
                value={goalName}
                onChange={e => setGoalName(e.target.value)}
                placeholder="z.B. Notgroschen, Japan-Reise oder Weiterbildung"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Zielbetrag (CHF) *
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="1"
                  required
                  value={goalTargetAmount}
                  onChange={e => setGoalTargetAmount(e.target.value)}
                  placeholder="z.B. 10000.00"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bereits gespart (CHF)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  value={goalCurrentAmount}
                  onChange={e => setGoalCurrentAmount(e.target.value)}
                  placeholder="z.B. 2500.00"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gewünschtes Zieldatum *
                </label>
                <input
                  type="date"
                  required
                  value={goalTargetDate}
                  onChange={e => setGoalTargetDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Monatliche Sparrate (CHF)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  value={goalMonthlyRate}
                  onChange={e => setGoalMonthlyRate(e.target.value)}
                  placeholder="z.B. 300.00"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notiz / Zweck (optional)
              </label>
              <input
                type="text"
                value={goalNote}
                onChange={e => setGoalNote(e.target.value)}
                placeholder="z.B. 3 Monatsausgaben als Sicherheitspuffer"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowGoalModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
              >
                Speichern
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Deposit Modal */}
      {depositGoal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleDepositSubmit} className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Einzahlung auf «{depositGoal.name}»
            </h3>
            <p className="text-xs text-slate-600">
              Dieser Betrag wird als Spartransfer erfasst und erhöht dein angespartes Guthaben.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Einzahlungsbetrag (CHF) *
              </label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                required
                value={depositAmount}
                onChange={e => setDepositAmount(e.target.value)}
                placeholder="z.B. 350.00"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Datum der Einzahlung *
              </label>
              <input
                type="date"
                required
                value={depositDate}
                onChange={e => setDepositDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notiz (optional)
              </label>
              <input
                type="text"
                value={depositNote}
                onChange={e => setDepositNote(e.target.value)}
                placeholder="z.B. Monatliche Sparüberweisung"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDepositGoal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
              >
                Einzahlung verbuchen
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Delete Goal Confirmation Modal */}
      {deleteConfirmGoal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Sparziel löschen?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Möchtest du das Sparziel «<strong>{deleteConfirmGoal.name}</strong>» wirklich entfernen?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmGoal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSavingsGoal(deleteConfirmGoal.id);
                  setDeleteConfirmGoal(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
