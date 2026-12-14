/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FinanzioProvider } from './context/FinanzioContext';
import { DeviceModeProvider, useDeviceMode } from './context/DeviceModeContext';
import { DeviceSwitcherBar } from './components/DeviceSwitcherBar';
import { Navigation, NavTab } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { FinancesView } from './components/FinancesView';
import { PlanningView } from './components/PlanningView';
import { TransactionsView } from './components/TransactionsView';
import { BillsView } from './components/BillsView';
import { BudgetsView } from './components/BudgetsView';
import { SavingsView } from './components/SavingsView';
import { ShoppingMealView } from './components/ShoppingMealView';
import { TipsHelperView } from './components/TipsHelperView';
import { RemindersView } from './components/RemindersView';
import { SettingsDataView } from './components/SettingsDataView';
import { TransactionModal } from './components/TransactionModal';
import { BillModal } from './components/BillModal';
import { BillPayModal } from './components/BillPayModal';
import { OnboardingModal } from './components/OnboardingModal';
import { Transaction, Bill, TransactionType } from './types';
import { Smartphone, Monitor } from 'lucide-react';
import { OfflineIndicator } from './components/PWAInstallButton';

function AppContent() {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const { deviceMode, isMobileView, isDesktopView } = useDeviceMode();

  // Transaction Modal State
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txModalType, setTxModalType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Bill Modal State
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  // Bill Pay Modal State
  const [payingBill, setPayingBill] = useState<Bill | null>(null);

  // Onboarding Modal State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Handlers
  const handleOpenNewTransaction = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setTxModalType(type);
    setIsTxModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalType(tx.type);
    setIsTxModalOpen(true);
  };

  const handleOpenNewBill = () => {
    setEditingBill(null);
    setIsBillModalOpen(true);
  };

  const handleEditBill = (bill: Bill) => {
    setEditingBill(bill);
    setIsBillModalOpen(true);
  };

  const handleMarkBillPaid = (bill: Bill) => {
    setPayingBill(bill);
  };

  // Main views renderer
  const renderCurrentView = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView
            onOpenNewTransaction={handleOpenNewTransaction}
            onOpenNewBill={handleOpenNewBill}
            onSelectTab={setCurrentTab}
            onMarkBillPaid={handleMarkBillPaid}
          />
        );
      case 'transactions':
      case 'finances':
        return (
          <TransactionsView
            onOpenNewTransaction={handleOpenNewTransaction}
            onEditTransaction={handleEditTransaction}
          />
        );
      case 'bills':
        return (
          <BillsView
            onOpenNewBill={handleOpenNewBill}
            onEditBill={handleEditBill}
            onMarkBillPaid={handleMarkBillPaid}
          />
        );
      case 'budgets':
      case 'planning':
        return <BudgetsView />;
      case 'savings':
        return <SavingsView />;
      case 'shopping':
        return <ShoppingMealView />;
      case 'tips':
        return <TipsHelperView onSelectTab={setCurrentTab} />;
      case 'reminders':
        return <RemindersView onSelectTab={setCurrentTab} />;
      case 'settings':
        return <SettingsDataView />;
      default:
        return (
          <DashboardView
            onOpenNewTransaction={handleOpenNewTransaction}
            onOpenNewBill={handleOpenNewBill}
            onSelectTab={setCurrentTab}
            onMarkBillPaid={handleMarkBillPaid}
          />
        );
    }
  };

  // If user explicitly chose 'mobile' device mode on a wide screen, show realistic smartphone mockup shell
  const isSimulatedPhoneOnDesktop = deviceMode === 'mobile';

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-slate-800 flex flex-col antialiased">
      {/* Top Device Switcher Bar (Telefon / Computer / Auto) */}
      <DeviceSwitcherBar />

      {/* Main Container */}
      {isSimulatedPhoneOnDesktop ? (
        /* ==================================================== */
        /* SIMULATED SMARTPHONE FRAME (ON COMPUTER SCREEN)      */
        /* ==================================================== */
        <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-6 bg-slate-900/10">
          <div className="w-full max-w-[420px] bg-white rounded-[44px] shadow-2xl border-[10px] border-slate-900 overflow-hidden relative flex flex-col h-[860px] max-h-[92vh] [transform:translateZ(0)]">
            {/* Simulated Phone Top Speaker & Dynamic Island */}
            <div className="bg-[#0C3829] pt-2 px-6 pb-1 text-white flex items-center justify-between text-[11px] font-semibold shrink-0 select-none">
              <span>09:41</span>
              <div className="w-20 h-4 bg-black rounded-full mx-auto" />
              <div className="flex items-center gap-1.5 font-mono">
                <span>5G</span>
                <span>100%</span>
              </div>
            </div>

            {/* Mobile App Navigation & Header */}
            <Navigation
              currentTab={currentTab}
              onSelectTab={setCurrentTab}
              onOpenNewTransaction={handleOpenNewTransaction}
              onOpenNewBill={handleOpenNewBill}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
            />

            {/* Mobile Scrollable Viewport */}
            <div className="flex-1 overflow-y-auto p-4 pb-24 bg-[#FBF9F5]">
              {renderCurrentView()}
            </div>
          </div>

          <div className="mt-3 text-xs text-slate-600 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-800" />
            <span className="font-medium">Smartphone-Ansicht aktiv: Touch-Zonen & 5-Tab Daumennavigation.</span>
          </div>
        </div>
      ) : (
        /* ==================================================== */
        /* STANDARD RESPONSIVE / DESKTOP WIDESCREEN CONTAINER   */
        /* ==================================================== */
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 bg-[#FBF9F5]">
          <Navigation
            currentTab={currentTab}
            onSelectTab={setCurrentTab}
            onOpenNewTransaction={handleOpenNewTransaction}
            onOpenNewBill={handleOpenNewBill}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />

          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full pb-28 lg:pb-8">
            {renderCurrentView()}
          </main>
        </div>
      )}

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        initialType={txModalType}
        editingTransaction={editingTx}
      />

      <BillModal
        isOpen={isBillModalOpen}
        onClose={() => setIsBillModalOpen(false)}
        editingBill={editingBill}
      />

      <BillPayModal
        bill={payingBill}
        onClose={() => setPayingBill(null)}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <DeviceModeProvider>
      <FinanzioProvider>
        <AppContent />
      </FinanzioProvider>
    </DeviceModeProvider>
  );
}
