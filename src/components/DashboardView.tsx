/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Receipt,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  Info
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { useDeviceMode } from '../context/DeviceModeContext';
import {
  formatCHF,
  formatDateCH,
  GERMAN_MONTHS,
  daysBetween,
  getTodayISO
} from '../utils/formatters';
import { Bill } from '../types';

interface DashboardViewProps {
  onOpenNewTransaction: (type?: 'income' | 'expense') => void;
  onOpenNewBill: () => void;
  onSelectTab: (tab: any) => void;
  onMarkBillPaid: (bill: Bill) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenNewTransaction,
  onOpenNewBill,
  onSelectTab,
  onMarkBillPaid,
}) => {
  const {
    selectedYear,
    selectedMonth,
    nextMonth,
    prevMonth,
    jumpToCurrentMonth,
    monthSummary,
    budgetStatuses,
    bills,
    ruleBasedTips,
    settings,
  } = useFinanzio();

  const { isMobileView } = useDeviceMode();
  const [showCalcInfo, setShowCalcInfo] = useState(false);

  const todayISO = getTodayISO();
  const currentMonthName = GERMAN_MONTHS[selectedMonth - 1];

  const sortedOpenBills = useMemo(() => {
    return bills
      .filter(b => b.status === 'open')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [bills]);

  const sortedBudgets = useMemo(() => {
    const priority = { exceeded: 0, reached: 1, warning: 2, normal: 3 };
    return [...budgetStatuses].sort((a, b) => {
      const diff = priority[a.status] - priority[b.status];
      return diff !== 0 ? diff : b.percentage - a.percentage;
    });
  }, [budgetStatuses]);

  // Donut-Ring Berechnung für die Monats-Aufteilung
  const donutSegments = useMemo(() => {
    const total = Math.max(
      monthSummary.totalIncome,
      monthSummary.actualExpenses +
        monthSummary.totalPendingCommitments +
        monthSummary.totalPlannedSavingsAndReserves
    );

    if (total <= 0) {
      return {
        empty: true,
        freePct: 0,
        segments: [] as Array<{ color: string; strokeDasharray: string; strokeDashoffset: number }>,
      };
    }

    const r = 42;
    const c = 2 * Math.PI * r; // ~263.89

    const spent = Math.max(0, monthSummary.actualExpenses);
    const billsPending = Math.max(0, monthSummary.totalPendingCommitments);
    const saved = Math.max(0, monthSummary.totalPlannedSavingsAndReserves);
    const free = Math.max(0, monthSummary.freeBudget);

    const sumParts = spent + billsPending + saved + free;
    const norm = sumParts > 0 ? sumParts : 1;

    const parts = [
      { value: spent, color: '#F43F5E' },       // Ausgaben (Rose)
      { value: billsPending, color: '#F59E0B' }, // Rechnungen (Amber)
      { value: saved, color: '#84CC16' },        // Sparen (Lime)
      { value: free, color: '#0C3829' },         // Frei (Dark Green)
    ];

    let accumulated = 0;
    const segments = parts
      .filter(p => p.value > 0)
      .map(p => {
        const len = (p.value / norm) * c;
        const offset = -accumulated;
        accumulated += len;
        return {
          color: p.color,
          strokeDasharray: `${len} ${c - len}`,
          strokeDashoffset: offset,
        };
      });

    const freePct = monthSummary.totalIncome > 0
      ? Math.max(0, Math.round((free / monthSummary.totalIncome) * 100))
      : 0;

    return { empty: false, freePct, segments };
  }, [monthSummary]);

  const isNegative = monthSummary.freeBudget < 0;
  const topTip = ruleBasedTips[0];

  return (
    <div className="space-y-6 pb-10 max-w-6xl mx-auto">
      {/* 1. Ruhige Kopfzeile */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Übersicht
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {currentMonthName} {selectedYear}
            {settings.isUsingSampleData && (
              <>
                {' · '}
                <button
                  onClick={() => onSelectTab('settings')}
                  className="text-[#0C3829] font-medium hover:underline cursor-pointer"
                >
                  Beispieldaten
                </button>
              </>
            )}
          </p>
        </div>

        {/* Kompakter Monatswechsler */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            <button
              onClick={prevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              aria-label="Vorheriger Monat"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-semibold text-slate-800 min-w-[105px] text-center whitespace-nowrap">
              {currentMonthName} {selectedYear}
            </span>
            <button
              onClick={nextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              aria-label="Nächster Monat"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={jumpToCurrentMonth}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
          >
            Heute
          </button>
        </div>
      </div>

      {/* 2. Hauptbereich: Frei verfügbar + Monats-Ring */}
      <div className={isMobileView ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch'}>
        {/* Linke Hero-Karte: Noch frei verfügbar + Schnellaktionen */}
        <div
          className={`${
            isMobileView ? '' : 'lg:col-span-7'
          } bg-[#0C3829] text-white rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-emerald-200">
                Diesen Monat noch frei
              </span>
              <button
                onClick={() => setShowCalcInfo(!showCalcInfo)}
                className="text-xs text-emerald-200/80 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
                <span>{showCalcInfo ? 'Ausblenden' : 'Erklärung'}</span>
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
              <span
                className={`text-3xl sm:text-5xl font-extrabold font-mono tabular-nums tracking-tight ${
                  isNegative ? 'text-rose-300' : 'text-white'
                }`}
              >
                {formatCHF(monthSummary.freeBudget)}
              </span>
              {isNegative && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-200">
                  <AlertCircle className="w-4 h-4" />
                  <span>Überzogen</span>
                </span>
              )}
            </div>

            {showCalcInfo ? (
              <div className="mt-3 pt-3 border-t border-white/15 text-xs text-emerald-100/90 space-y-1">
                <p>
                  Einnahmen ({formatCHF(monthSummary.totalIncome)}) minus Ausgaben, offene Rechnungen und geplantes Sparen.
                </p>
                <p className="text-emerald-200/80 font-mono tabular-nums">
                  Aktueller Kontostand: {formatCHF(monthSummary.actualAccountBalance)}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-emerald-200/75">
                Offene Rechnungen und Sparbeträge sind schon weggerechnet.
              </p>
            )}
          </div>

          {/* 3 Direkte Schnellaktionen */}
          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <button
              onClick={() => onOpenNewTransaction('expense')}
              className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowDownLeft className="w-4 h-4 text-rose-300 shrink-0" />
              <span>Ausgabe</span>
            </button>

            <button
              onClick={() => onOpenNewTransaction('income')}
              className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowUpRight className="w-4 h-4 text-lime-300 shrink-0" />
              <span>Einnahme</span>
            </button>

            <button
              onClick={onOpenNewBill}
              className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-[#0C3829] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0 stroke-[2.5]" />
              <span>Rechnung</span>
            </button>
          </div>
        </div>

        {/* Rechte Monats-Bilanz Karte mit Ring-Grafik */}
        <div
          className={`${
            isMobileView ? '' : 'lg:col-span-5'
          } bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col justify-between gap-4 shadow-xs`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm sm:text-base">
              Dein Monat auf einen Blick
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Lohn: {formatCHF(monthSummary.totalIncome)}
            </span>
          </div>

          <div className="flex items-center gap-5 my-auto">
            {/* Ruhiges SVG Donut-Diagramm */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="12"
                />
                {!donutSegments.empty &&
                  donutSegments.segments.map((seg, i) => (
                    <circle
                      key={i}
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                      strokeLinecap="butt"
                    />
                  ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                  {donutSegments.freePct}%
                </span>
                <span className="text-[10px] text-slate-400 leading-none mt-0.5">frei</span>
              </div>
            </div>

            {/* 3 Klare Kennzahlen mit Farblegende */}
            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 shrink-0" />
                  <span>Ausgegeben</span>
                </div>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatCHF(monthSummary.actualExpenses, false)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 shrink-0" />
                  <span>Offen</span>
                </div>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatCHF(monthSummary.totalPendingCommitments, false)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-xs bg-lime-500 shrink-0" />
                  <span>Gespart</span>
                </div>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatCHF(monthSummary.totalPlannedSavingsAndReserves, false)}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#0C3829] font-semibold">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0C3829] shrink-0" />
                  <span>Frei</span>
                </div>
                <span className="font-mono tabular-nums font-bold text-[#0C3829]">
                  {formatCHF(monthSummary.freeBudget, false)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Ein einziger ruhiger Helfer-Hinweis (falls vorhanden) */}
      {topTip && (
        <button
          onClick={() => onSelectTab(topTip.actionTab || 'tips')}
          className="w-full text-left bg-[#F3F8F5] hover:bg-[#EAF3EE] border border-emerald-200/80 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                topTip.type === 'warning'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-100 text-[#0C3829]'
              }`}
            >
              {topTip.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <Lightbulb className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-bold text-slate-900 block truncate">
                {topTip.title}
              </span>
              <span className="text-xs text-slate-600 block truncate">
                {topTip.actionRecommendation}
              </span>
            </div>
          </div>

          <span className="text-xs font-semibold text-[#0C3829] flex items-center gap-1 shrink-0 whitespace-nowrap">
            <span>Ansehen</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {/* 4. Nur 2 klare Hauptbereiche: Rechnungen & Budgets */}
      <div className={isMobileView ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-1 lg:grid-cols-2 gap-5'}>
        {/* Bereich A: Was steht an? (Offene Rechnungen) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-900 text-base">
                Offene Rechnungen
              </h2>
              <button
                onClick={() => onSelectTab('bills')}
                className="text-xs font-semibold text-[#0C3829] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Alle ({bills.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {sortedOpenBills.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                <span>Alles erledigt — keine offenen Rechnungen.</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {sortedOpenBills.slice(0, 4).map(bill => {
                  const days = daysBetween(todayISO, bill.dueDate);
                  const isOverdue = days < 0;

                  return (
                    <div
                      key={bill.id}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isOverdue && (
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          )}
                          <span className="font-semibold text-slate-900 text-sm truncate">
                            {bill.issuer}
                          </span>
                        </div>
                        <span
                          className={`text-xs block mt-0.5 ${
                            isOverdue ? 'text-rose-700 font-semibold' : 'text-slate-500'
                          }`}
                        >
                          {isOverdue
                            ? `Überfällig · ${formatDateCH(bill.dueDate)}`
                            : `Fällig am ${formatDateCH(bill.dueDate)}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono tabular-nums font-bold text-slate-900 text-sm">
                          {formatCHF(bill.amount)}
                        </span>
                        <button
                          onClick={() => onMarkBillPaid(bill)}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Bezahlt
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bereich B: Wie stehen meine Budgets? */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-900 text-base">
                Deine Budgets
              </h2>
              <button
                onClick={() => onSelectTab('budgets')}
                className="text-xs font-semibold text-[#0C3829] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Anpassen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {sortedBudgets.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                Noch keine Budgets angelegt.{' '}
                <button
                  onClick={() => onSelectTab('budgets')}
                  className="text-[#0C3829] font-semibold underline cursor-pointer"
                >
                  Jetzt festlegen
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedBudgets.slice(0, 4).map(b => {
                  const isExceeded = b.status === 'exceeded';
                  const isWarning = b.status === 'warning' || b.status === 'reached';

                  return (
                    <div key={b.category} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isExceeded ? (
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          ) : isWarning ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : null}
                          <span className="font-semibold text-slate-800 truncate">
                            {b.category}
                          </span>
                        </div>

                        <span
                          className={`font-mono tabular-nums text-xs shrink-0 ${
                            isExceeded
                              ? 'text-rose-700 font-bold'
                              : isWarning
                              ? 'text-amber-700 font-semibold'
                              : 'text-slate-600 font-medium'
                          }`}
                        >
                          {isExceeded
                            ? `${formatCHF(b.overspent)} drüber`
                            : `${formatCHF(b.remaining)} übrig`}
                        </span>
                      </div>

                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isExceeded
                              ? 'bg-rose-600'
                              : isWarning
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.min(100, b.percentage)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
