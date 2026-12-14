/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  PieChart,
  PiggyBank,
  ShoppingCart,
  Lightbulb,
  Bell,
  Settings,
  Plus,
  X,
  ChevronRight
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { useDeviceMode } from '../context/DeviceModeContext';
import { PWAInstallButton } from './PWAInstallButton';

export type NavTab =
  | 'dashboard'
  | 'transactions'
  | 'bills'
  | 'budgets'
  | 'savings'
  | 'shopping'
  | 'tips'
  | 'reminders'
  | 'settings'
  | 'finances'
  | 'planning';

interface NavigationProps {
  currentTab: string;
  onSelectTab: (tab: NavTab) => void;
  onOpenNewTransaction: (type?: 'income' | 'expense') => void;
  onOpenNewBill: () => void;
  onOpenOnboarding: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  onOpenNewTransaction,
  onOpenNewBill,
}) => {
  const { settings, loadSampleData, resetToCleanData, bills, ruleBasedTips, budgetStatuses, isDemoSession } = useFinanzio();
  const { isDesktopView, isMobileView } = useDeviceMode();
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showMoreMobile, setShowMoreMobile] = useState(false);

  // Counter helpers
  const openBillsCount = bills.filter(b => b.status === 'open').length;
  const warningsCount = budgetStatuses.filter(b => b.status === 'warning' || b.status === 'exceeded').length;
  const tipsCount = ruleBasedTips.length;

  const allNavItems = [
    { id: 'dashboard' as NavTab, label: 'Übersicht', icon: LayoutDashboard },
    { id: 'transactions' as NavTab, label: 'Buchungen', icon: ArrowLeftRight },
    { id: 'bills' as NavTab, label: 'Rechnungen', icon: Receipt, badge: openBillsCount > 0 ? `${openBillsCount}` : undefined, badgeColor: 'bg-amber-500' },
    { id: 'budgets' as NavTab, label: 'Budgets', icon: PieChart, badge: warningsCount > 0 ? `${warningsCount}` : undefined, badgeColor: 'bg-rose-500' },
    { id: 'savings' as NavTab, label: 'Sparziele', icon: PiggyBank },
    { id: 'shopping' as NavTab, label: 'Einkauf', icon: ShoppingCart },
    { id: 'tips' as NavTab, label: 'Spar-Tipps', icon: Lightbulb, badge: tipsCount > 0 ? `${tipsCount}` : undefined, badgeColor: 'bg-lime-400 text-slate-900' },
    { id: 'reminders' as NavTab, label: 'Erinnerungen', icon: Bell },
  ];

  const mobilePrimaryTabs = [
    { id: 'dashboard' as NavTab, label: 'Übersicht', icon: LayoutDashboard },
    { id: 'transactions' as NavTab, label: 'Buchungen', icon: ArrowLeftRight },
    { id: 'bills' as NavTab, label: 'Rechnungen', icon: Receipt, badge: openBillsCount > 0 ? `${openBillsCount}` : undefined },
    { id: 'budgets' as NavTab, label: 'Budgets', icon: PieChart },
  ];

  const mobileSecondaryTabs = [
    { id: 'savings' as NavTab, label: 'Sparziele', icon: PiggyBank, desc: 'Ziele & geplante Sparraten' },
    { id: 'shopping' as NavTab, label: 'Einkauf & Menü', icon: ShoppingCart, desc: 'Einkaufsliste, Wochenplan & Vorräte' },
    { id: 'tips' as NavTab, label: 'Spar-Tipps', icon: Lightbulb, desc: 'Konkrete Spartipps für dich', badge: tipsCount > 0 ? `${tipsCount}` : undefined },
    { id: 'reminders' as NavTab, label: 'Erinnerungen', icon: Bell, desc: 'Fälligkeiten & Termine' },
    { id: 'settings' as NavTab, label: 'Einstellungen', icon: Settings, desc: 'Sicherung, Daten & Modus' },
  ];

  const isMoreTabActive = ['savings', 'shopping', 'tips', 'reminders', 'settings'].includes(currentTab);

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      {isDesktopView && (
        <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0C3829] text-white shrink-0 border-r border-[#1B5842] h-screen sticky top-0 z-30 select-none">
          {/* Logo & Datenmodus */}
          <div className="p-4 border-b border-[#1B5842]/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-lime-400 text-[#0C3829] flex items-center justify-center font-bold text-base shadow-xs">
                F
              </div>
              <div>
                <span className="text-base font-bold tracking-tight block leading-tight">Finanzio</span>
                <span className="text-[10px] text-emerald-300/80">Dein Finanz-Helfer</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (isDemoSession) {
                  loadSampleData();
                } else if (settings.isUsingSampleData) {
                  resetToCleanData();
                } else {
                  loadSampleData();
                }
              }}
              className="text-[10px] text-emerald-200 hover:text-white bg-white/10 hover:bg-white/15 px-2 py-1 rounded-md transition-colors cursor-pointer"
              title={isDemoSession ? 'Demo auf Anfang zurücksetzen' : 'Zwischen Musterdaten und eigenen Daten wechseln'}
            >
              {isDemoSession ? 'Demo' : settings.isUsingSampleData ? 'Muster' : 'Eigene'}
            </button>
          </div>

          {/* Schnellerfassen Button */}
          <div className="p-3">
            <div className="relative">
              <button
                onClick={() => setShowQuickAdd(!showQuickAdd)}
                className="w-full py-2.5 px-3 bg-lime-400 hover:bg-lime-300 text-[#0C3829] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ Neu erfassen</span>
              </button>

              {showQuickAdd && (
                <div
                  className="absolute left-0 right-0 top-11 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs font-medium"
                  onMouseLeave={() => setShowQuickAdd(false)}
                >
                  <button
                    onClick={() => {
                      setShowQuickAdd(false);
                      onOpenNewTransaction('expense');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    <span>Ausgabe erfassen</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuickAdd(false);
                      onOpenNewTransaction('income');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    <span>Einnahme erfassen</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuickAdd(false);
                      onOpenNewBill();
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>Rechnung erfassen</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Haupt-Navigation (Alle Original-Tabs aus Version 1) */}
          <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
            {allNavItems.map(item => {
              const Icon = item.icon;
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-emerald-100/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-lime-300' : 'text-emerald-300/70'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${item.badgeColor || 'bg-amber-500 text-white'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer: PWA Install & Einstellungen */}
          <div className="p-3 border-t border-[#1B5842]/60 space-y-2">
            <PWAInstallButton variant="sidebar" />
            <button
              onClick={() => onSelectTab('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                currentTab === 'settings'
                  ? 'bg-white/15 text-white font-bold'
                  : 'text-emerald-100/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Einstellungen & Sicherung</span>
            </button>
          </div>
        </aside>
      )}

      {/* MOBILE HEADER (48px) */}
      {isMobileView && (
        <>
          <header className="sticky top-0 z-30 bg-[#0C3829] text-white px-3 h-12 flex items-center justify-between border-b border-[#1B5842]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-lime-400 text-[#0C3829] flex items-center justify-center font-bold text-xs">
                F
              </div>
              <span className="font-bold text-sm tracking-tight">Finanzio</span>
            </div>

            <div className="flex items-center gap-1.5">
              <PWAInstallButton variant="compact" />
              <button
                onClick={() => setShowQuickAdd(true)}
                className="py-1 px-2.5 rounded-lg bg-lime-400 text-[#0C3829] font-bold text-xs flex items-center gap-1 cursor-pointer"
                title="Neu erfassen"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Neu</span>
              </button>

              <button
                onClick={() => onSelectTab('settings')}
                className="p-1.5 rounded-lg hover:bg-white/10 text-emerald-200 hover:text-white cursor-pointer"
                title="Einstellungen"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Mobile Quick-Add Mini Sheet */}
          {showQuickAdd && (
            <div
              className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center p-3"
              onClick={() => setShowQuickAdd(false)}
            >
              <div
                className="bg-white rounded-2xl w-full max-w-sm p-4 space-y-2 shadow-xl"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
                  <span>Neu erfassen</span>
                  <button onClick={() => setShowQuickAdd(false)} className="p-1 text-slate-400">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setShowQuickAdd(false);
                    onOpenNewTransaction('expense');
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-2.5 text-xs font-semibold text-slate-800 text-left"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span>Ausgabe hinzufügen</span>
                </button>
                <button
                  onClick={() => {
                    setShowQuickAdd(false);
                    onOpenNewTransaction('income');
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-2.5 text-xs font-semibold text-slate-800 text-left"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span>Einnahme hinzufügen</span>
                </button>
                <button
                  onClick={() => {
                    setShowQuickAdd(false);
                    onOpenNewBill();
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-2.5 text-xs font-semibold text-slate-800 text-left"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Rechnung erfassen</span>
                </button>
              </div>
            </div>
          )}

          {/* Mobile "Mehr" Sheet */}
          {showMoreMobile && (
            <div
              className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center p-3"
              onClick={() => setShowMoreMobile(false)}
            >
              <div
                className="bg-white rounded-2xl w-full max-w-sm p-4 space-y-2 shadow-2xl"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
                  <span>Weitere Bereiche</span>
                  <button onClick={() => setShowMoreMobile(false)} className="p-1 text-slate-400">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  {mobileSecondaryTabs.map(item => {
                    const Icon = item.icon;
                    const active = currentTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setShowMoreMobile(false);
                          onSelectTab(item.id);
                        }}
                        className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-colors ${
                          active ? 'bg-emerald-50 text-[#0C3829] font-bold' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className={`w-4 h-4 ${active ? 'text-[#0C3829]' : 'text-slate-500'}`} />
                          <div>
                            <span className="text-xs font-semibold block">{item.label}</span>
                            <span className="text-[10px] text-slate-400 block">{item.desc}</span>
                          </div>
                        </div>
                        {item.badge && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-lime-400 text-slate-900">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* MOBILE BOTTOM BAR (4 Haupt-Tabs + Mehr) */}
          <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 h-14 flex items-center justify-around shadow-lg">
            {mobilePrimaryTabs.map(item => {
              const Icon = item.icon;
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex flex-col items-center justify-center w-16 h-12 rounded-lg cursor-pointer relative transition-colors ${
                    active ? 'text-[#0C3829] font-bold' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#0C3829] stroke-[2.5]' : ''}`} />
                  <span className="text-[10px] mt-0.5">{item.label}</span>
                  {item.badge && (
                    <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-amber-500" />
                  )}
                </button>
              );
            })}

            {/* "Mehr" Button */}
            <button
              onClick={() => setShowMoreMobile(true)}
              className={`flex flex-col items-center justify-center w-16 h-12 rounded-lg cursor-pointer relative transition-colors ${
                isMoreTabActive ? 'text-[#0C3829] font-bold' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <Lightbulb className={`w-4 h-4 ${isMoreTabActive ? 'text-[#0C3829] stroke-[2.5]' : ''}`} />
              <span className="text-[10px] mt-0.5">Mehr...</span>
              {tipsCount > 0 && !isMoreTabActive && (
                <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-lime-500" />
              )}
            </button>
          </nav>
        </>
      )}
    </>
  );
};
