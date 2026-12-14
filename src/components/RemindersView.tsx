/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Bell,
  AlertCircle,
  Clock,
  PieChart,
  Calendar,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  Info
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { formatDateCH, formatCHF, daysBetween, getTodayISO, GERMAN_MONTHS } from '../utils/formatters';

interface RemindersViewProps {
  onSelectTab: (tab: any) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({ onSelectTab }) => {
  const {
    bills,
    budgetStatuses,
    reserves,
    transactions,
    settings,
    updateSettings,
    selectedMonth,
    isDemoSession,
  } = useFinanzio();

  const todayISO = getTodayISO();
  const [notificationStatusMsg, setNotificationStatusMsg] = useState<string | null>(null);

  // Overdue bills
  const overdueBills = useMemo(() => {
    return bills.filter(b => b.status === 'open' && b.dueDate < todayISO);
  }, [bills, todayISO]);

  // Due soon bills (0 to 5 days)
  const dueSoonBills = useMemo(() => {
    return bills.filter(b => {
      if (b.status !== 'open') return false;
      const days = daysBetween(todayISO, b.dueDate);
      return days >= 0 && days <= 5;
    });
  }, [bills, todayISO]);

  // Warning or reached budgets
  const alertedBudgets = useMemo(() => {
    return budgetStatuses.filter(b => b.status === 'warning' || b.status === 'reached' || b.status === 'exceeded');
  }, [budgetStatuses]);

  // Upcoming annual reserve payments in current or next month
  const upcomingReserves = useMemo(() => {
    const nextMonth = selectedMonth === 12 ? 1 : selectedMonth + 1;
    return reserves.filter(r => r.dueMonth === selectedMonth || r.dueMonth === nextMonth);
  }, [reserves, selectedMonth]);

  // Subscriptions with cancellation reminder
  const subscriptions = useMemo(() => {
    return transactions.filter(
      t => t.type === 'expense' && t.category === 'Handy, Internet und Abos' && t.recurrence !== 'none'
    );
  }, [transactions]);

  // Request real browser notification permission (disabled in isolated demo mode)
  const handleToggleBrowserNotifications = async () => {
    if (isDemoSession) {
      setNotificationStatusMsg('In der Demo-Version werden Erinnerungen direkt in der App angezeigt (keine System-Meldungen).');
      return;
    }

    if (!('Notification' in window)) {
      setNotificationStatusMsg('Dieser Browser unterstützt keine Web-Benachrichtigungen.');
      return;
    }

    if (Notification.permission === 'granted') {
      const nextState = !settings.browserNotificationsEnabled;
      updateSettings({ browserNotificationsEnabled: nextState });
      setNotificationStatusMsg(nextState ? 'Browser-Benachrichtigungen sind aktiv.' : 'Browser-Benachrichtigungen deaktiviert.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        updateSettings({ browserNotificationsEnabled: true });
        new Notification('Finanzio aktiviert', {
          body: 'Du erhältst Erinnerungen an fällige Rechnungen und Budgetgrenzen.',
        });
        setNotificationStatusMsg('Benachrichtigungen erfolgreich im Browser aktiviert!');
      } else {
        updateSettings({ browserNotificationsEnabled: false });
        setNotificationStatusMsg('Benachrichtigungen wurden im Browser nicht erlaubt.');
      }
    } catch (e) {
      setNotificationStatusMsg('Fehler beim Abfragen der Browser-Berechtigung.');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Erinnerungen & Fristen
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Fällige Rechnungen, Budgetwarnungen und Kündigungstermine im Überblick.
          </p>
        </div>

        {/* Real Browser Notification Toggle */}
        <div className="flex flex-col sm:items-end gap-1">
          <button
            onClick={handleToggleBrowserNotifications}
            className={`py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              settings.browserNotificationsEnabled
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>
              {settings.browserNotificationsEnabled ? 'Browser-Hinweise aktiv' : 'Browser-Hinweise aktivieren'}
            </span>
          </button>
          {notificationStatusMsg && (
            <span className="text-[11px] text-slate-500">{notificationStatusMsg}</span>
          )}
        </div>
      </div>


      {/* 1. Overdue Bills (Critical) */}
      {overdueBills.length > 0 && (
        <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-600" />
              <h2 className="text-base font-bold text-rose-900">
                Überfällige Rechnungen ({overdueBills.length})
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('bills')}
              className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
            >
              Zu den Rechnungen
            </button>
          </div>

          <div className="space-y-2">
            {overdueBills.map(b => {
              const days = Math.abs(daysBetween(todayISO, b.dueDate));
              return (
                <div key={b.id} className="p-3 rounded-xl bg-white border border-rose-200 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{b.issuer}</span>
                    <span className="text-rose-700 font-medium">
                      Überfällig seit {days} Tag{days === 1 ? '' : 'en'} (Fällig war: {formatDateCH(b.dueDate)})
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {formatCHF(b.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Due Soon Bills (0 - 5 days) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">
              In den nächsten 5 Tagen fällig ({dueSoonBills.length})
            </h2>
          </div>
          <button
            onClick={() => onSelectTab('bills')}
            className="text-xs font-semibold text-[#0C3829] hover:underline cursor-pointer"
          >
            Alle Rechnungen
          </button>
        </div>

        {dueSoonBills.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">Keine Rechnungen in den nächsten 5 Tagen fällig.</p>
        ) : (
          <div className="space-y-2">
            {dueSoonBills.map(b => {
              const days = daysBetween(todayISO, b.dueDate);
              return (
                <div key={b.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 block">{b.issuer}</span>
                    <span className="text-amber-800 font-medium">
                      {days === 0 ? 'Heute fällig!' : `Fällig in ${days} Tag(en) (${formatDateCH(b.dueDate)})`}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {formatCHF(b.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Budget Limits (80% and 100%) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-[#0C3829]" />
            <h2 className="text-base font-bold text-slate-900">
              Erreichte Budgetgrenzen ({alertedBudgets.length})
            </h2>
          </div>
          <button
            onClick={() => onSelectTab('budgets')}
            className="text-xs font-semibold text-[#0C3829] hover:underline cursor-pointer"
          >
            Budgets anpassen
          </button>
        </div>

        {alertedBudgets.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">Alle Kategorienbudgets liegen sicher unter 80 %.</p>
        ) : (
          <div className="space-y-2">
            {alertedBudgets.map(b => (
              <div
                key={b.category}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                  b.status === 'exceeded'
                    ? 'bg-rose-50/60 border-rose-200'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <div>
                  <span className="font-bold text-slate-900 block">{b.category}</span>
                  <span className={b.status === 'exceeded' ? 'text-rose-700 font-semibold' : 'text-amber-800'}>
                    {b.status === 'exceeded'
                      ? `Überschritten um ${formatCHF(b.overspent)} (${b.percentage} %)`
                      : `${b.percentage} % verbraucht. ${formatCHF(b.remaining)} übrig.`}
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  {formatCHF(b.spent)} / {formatCHF(b.budget)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Upcoming Annual Payments */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-800" />
            <h2 className="text-base font-bold text-slate-900">
              Bevorstehende Jahresrechnungen (Rücklagen)
            </h2>
          </div>
          <button
            onClick={() => onSelectTab('budgets')}
            className="text-xs font-semibold text-[#0C3829] hover:underline cursor-pointer"
          >
            Rücklagen-Planer
          </button>
        </div>

        {upcomingReserves.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">Keine Jahresrechnungen im aktuellen oder Folgemonat fällig.</p>
        ) : (
          <div className="space-y-2">
            {upcomingReserves.map(r => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-900 block">{r.title}</span>
                  <span className="text-slate-500">
                    Fälligkeitsmonat: {GERMAN_MONTHS[r.dueMonth - 1]} · Angespart: {formatCHF(r.accumulatedAmount)}
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  {formatCHF(r.totalAnnualAmount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Subscriptions Overview */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Laufende Abonnemente & Kündigungskontrolle ({subscriptions.length})
          </h2>
          <button
            onClick={() => onSelectTab('transactions')}
            className="text-xs font-semibold text-[#0C3829] hover:underline cursor-pointer"
          >
            Buchungen ansehen
          </button>
        </div>

        <div className="space-y-2">
          {subscriptions.map(s => (
            <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-semibold text-slate-900 block">{s.title}</span>
                <span className="text-slate-500">
                  {s.recurrence === 'monthly' ? 'Monatliche Kündigungsfrist prüfen' : 'Laufender Vertrag'}
                </span>
              </div>
              <span className="font-mono font-semibold text-slate-900">
                {formatCHF(s.amount)}/Mt.
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
