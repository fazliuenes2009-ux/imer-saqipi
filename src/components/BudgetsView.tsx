/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  PieChart,
  Plus,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Edit2,
  Trash2,
  HelpCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { formatCHF, GERMAN_MONTHS, roundToRappen } from '../utils/formatters';
import { AnnualReserve } from '../types';

export const BudgetsView: React.FC = () => {
  const {
    budgetStatuses,
    setBudget,
    deleteBudget,
    reserves,
    addReserve,
    updateReserve,
    deleteReserve,
    allCategories,
    selectedMonth,
    selectedYear,
  } = useFinanzio();

  const currentMonthName = GERMAN_MONTHS[selectedMonth - 1];

  // Modals for editing/adding budget
  const [editingBudgetCategory, setEditingBudgetCategory] = useState<string | null>(null);
  const [budgetAmountInput, setBudgetAmountInput] = useState<string>('');

  // Modals for annual reserves
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [editingReserve, setEditingReserve] = useState<AnnualReserve | null>(null);
  const [reserveTitle, setReserveTitle] = useState('');
  const [reserveTotal, setReserveTotal] = useState('');
  const [reserveMonth, setReserveMonth] = useState('12');
  const [reserveCategory, setReserveCategory] = useState('Versicherungen');
  const [reserveNote, setReserveNote] = useState('');
  const [deleteConfirmReserve, setDeleteConfirmReserve] = useState<AnnualReserve | null>(null);

  // Open modal to set budget
  const handleOpenBudgetModal = (category: string, currentBudget: number) => {
    setEditingBudgetCategory(category);
    setBudgetAmountInput(currentBudget > 0 ? currentBudget.toString() : '');
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBudgetCategory) return;
    const val = parseFloat(budgetAmountInput);
    if (!isNaN(val) && val >= 0) {
      setBudget(editingBudgetCategory, val);
    }
    setEditingBudgetCategory(null);
  };

  // Open modal for reserve
  const handleOpenReserveModal = (res?: AnnualReserve) => {
    if (res) {
      setEditingReserve(res);
      setReserveTitle(res.title);
      setReserveTotal(res.totalAnnualAmount.toString());
      setReserveMonth(res.dueMonth.toString());
      setReserveCategory(res.category);
      setReserveNote(res.note || '');
    } else {
      setEditingReserve(null);
      setReserveTitle('');
      setReserveTotal('');
      setReserveMonth('12');
      setReserveCategory('Versicherungen');
      setReserveNote('');
    }
    setShowReserveModal(true);
  };

  const handleSaveReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const total = parseFloat(reserveTotal);
    if (!reserveTitle.trim() || isNaN(total) || total <= 0) return;

    if (editingReserve) {
      updateReserve(editingReserve.id, {
        title: reserveTitle.trim(),
        totalAnnualAmount: total,
        dueMonth: parseInt(reserveMonth, 10),
        category: reserveCategory,
        note: reserveNote.trim(),
      });
    } else {
      addReserve({
        title: reserveTitle.trim(),
        totalAnnualAmount: total,
        dueMonth: parseInt(reserveMonth, 10),
        accumulatedAmount: roundToRappen(total / 12 * 2), // initial baseline
        monthlyRate: roundToRappen(total / 12),
        category: reserveCategory,
        note: reserveNote.trim(),
      });
    }
    setShowReserveModal(false);
  };

  // Total monthly planned reserve sum
  const totalMonthlyReserves = reserves.reduce((s, r) => s + r.monthlyRate, 0);
  const totalAnnualReserves = reserves.reduce((s, r) => s + r.totalAnnualAmount, 0);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Monatsbudgets & Jahresrücklagen
          </h1>
          <p className="text-xs text-slate-500">
            Ausgabenlimits und monatliche Rücklagen für Grossrechnungen
          </p>
        </div>

        <button
          onClick={() => handleOpenReserveModal()}
          className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-lime-400" />
          <span>Jahresrücklage anlegen</span>
        </button>
      </div>

      {/* Part 1: Monthly Category Budgets */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-[#0C3829]" />
            <h2 className="text-lg font-bold text-slate-900">
              Kategorien-Budgets für {currentMonthName} {selectedYear}
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Warnung ab genau 80 % Verbrauch
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgetStatuses.map(b => {
            const isExceeded = b.status === 'exceeded';
            const isWarning = b.status === 'warning';
            const isReached = b.status === 'reached';

            return (
              <div
                key={b.category}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isExceeded
                    ? 'bg-rose-50/50 border-rose-200'
                    : isWarning
                    ? 'bg-amber-50/40 border-amber-200'
                    : 'bg-white border-slate-200/80'
                }`}
              >
                {/* Title & Actions */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-bold text-slate-900 text-sm">{b.category}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenBudgetModal(b.category, b.budget)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs flex items-center gap-1"
                      title="Budget ändern"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Anpassen</span>
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="relative w-full h-3 bg-slate-100 rounded-full overflow-hidden my-3">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isExceeded
                        ? 'bg-rose-600'
                        : isWarning || isReached
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(100, b.percentage)}%` }}
                  />
                  {/* 80% mark guideline */}
                  <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-black/20" title="80% Grenze" />
                </div>

                {/* Numbers */}
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 mb-2">
                  <span>Ausgegeben: {formatCHF(b.spent)}</span>
                  <span>Budget: {formatCHF(b.budget)}</span>
                </div>

                {/* Explicit Rule States */}
                {isExceeded ? (
                  <div className="p-2.5 rounded-xl bg-rose-100/70 text-rose-900 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Budget überschritten um {formatCHF(b.overspent)} ({b.percentage} %)!</span>
                  </div>
                ) : isReached ? (
                  <div className="p-2.5 rounded-xl bg-amber-100/70 text-amber-900 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Budget exakt zu 100 % erreicht. CHF 0.00 verbleibend.</span>
                  </div>
                ) : isWarning ? (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Du hast {b.percentage} % deines {b.category}-Budgets verbraucht. {formatCHF(b.remaining)} bleiben übrig.
                    </span>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 flex items-center justify-between">
                    <span className="text-emerald-700 font-medium">Im Plan ({b.percentage} %)</span>
                    <span className="font-mono">{formatCHF(b.remaining)} noch frei</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 2: Annual Reserves (Jahresrücklagen) */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Jahresrücklagen-Planer (Periodische Rechnungen)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Teilt jährliche Grossrechnungen (Serafe, Steuern, Versicherungen) in 12 gleichmässige Monatsraten.
            </p>
          </div>

          <div className="text-left sm:text-right font-mono text-xs">
            <span className="text-slate-500">Monatliche Rücklage total: </span>
            <span className="font-bold text-[#0C3829] text-sm">{formatCHF(totalMonthlyReserves)}/Mt.</span>
          </div>
        </div>


        {/* Reserves Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reserves.map(res => (
            <div key={res.id} className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="font-bold text-slate-900 text-sm">{res.title}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenReserveModal(res)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Bearbeiten"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmReserve(res)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Löschen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Jahresbetrag:</span>
                    <span className="font-mono font-semibold text-slate-800">{formatCHF(res.totalAnnualAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Monatliche Rücklage:</span>
                    <span className="font-mono font-bold text-emerald-800">{formatCHF(res.monthlyRate)}/Mt.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Fällig im:</span>
                    <span className="font-semibold text-slate-800">{GERMAN_MONTHS[res.dueMonth - 1]}</span>
                  </div>
                </div>

                {res.note && (
                  <p className="mt-2 text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg">
                    {res.note}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Bereits angespart:</span>
                <span className="font-mono font-bold text-[#0C3829]">{formatCHF(res.accumulatedAmount)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Budget Modal */}
      {editingBudgetCategory && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveBudget} className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Monatsbudget anpassen
            </h3>
            <p className="text-xs text-slate-600">
              Kategorie: <strong>{editingBudgetCategory}</strong>
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monatliches Budget (CHF)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                required
                value={budgetAmountInput}
                onChange={e => setBudgetAmountInput(e.target.value)}
                placeholder="z.B. 450.00"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingBudgetCategory(null)}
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

      {/* Annual Reserve Modal */}
      {showReserveModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveReserve} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              {editingReserve ? 'Jahresrücklage bearbeiten' : 'Neue Jahresrücklage anlegen'}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bezeichnung der Jahresrechnung *
              </label>
              <input
                type="text"
                required
                value={reserveTitle}
                onChange={e => setReserveTitle(e.target.value)}
                placeholder="z.B. Serafe Radio/TV oder Privathaftpflicht"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gesamter Jahresbetrag (CHF) *
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="1"
                  required
                  value={reserveTotal}
                  onChange={e => setReserveTotal(e.target.value)}
                  placeholder="z.B. 600.00"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fälligkeitsmonat *
                </label>
                <select
                  value={reserveMonth}
                  onChange={e => setReserveMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-hidden"
                >
                  {GERMAN_MONTHS.map((m, idx) => (
                    <option key={m} value={idx + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Calculated Monthly Rate preview */}
            {parseFloat(reserveTotal) > 0 && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-medium">
                Monatliche Sparrate: <strong>{formatCHF(parseFloat(reserveTotal) / 12)}/Monat</strong>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategorie
              </label>
              <select
                value={reserveCategory}
                onChange={e => setReserveCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-hidden"
              >
                {allCategories.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notiz (optional)
              </label>
              <input
                type="text"
                value={reserveNote}
                onChange={e => setReserveNote(e.target.value)}
                placeholder="z.B. Police-Nr. oder Zahlungskonto"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowReserveModal(false)}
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
      {/* Delete Reserve Confirmation Modal */}
      {deleteConfirmReserve && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Rücklage löschen?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Möchtest du «<strong>{deleteConfirmReserve.title}</strong>» wirklich entfernen?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmReserve(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteReserve(deleteConfirmReserve.id);
                  setDeleteConfirmReserve(null);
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
