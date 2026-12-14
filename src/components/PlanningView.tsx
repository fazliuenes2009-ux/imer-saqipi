/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BudgetsView } from './BudgetsView';
import { SavingsView } from './SavingsView';
import { PieChart, PiggyBank } from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';

export const PlanningView: React.FC = () => {
  const [subTab, setSubTab] = useState<'budgets' | 'savings'>('budgets');
  const { savingsGoals } = useFinanzio();

  return (
    <div className="space-y-4">
      {/* 2 Simple Tabs: Budgets & Sparziele */}
      <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200/80 rounded-xl max-w-sm shadow-xs">
        <button
          onClick={() => setSubTab('budgets')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'budgets'
              ? 'bg-[#0C3829] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <PieChart className="w-3.5 h-3.5" />
          <span>Monatsbudgets</span>
        </button>

        <button
          onClick={() => setSubTab('savings')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'savings'
              ? 'bg-[#0C3829] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <PiggyBank className="w-3.5 h-3.5" />
          <span>Sparziele ({savingsGoals.length})</span>
        </button>
      </div>

      {subTab === 'budgets' ? <BudgetsView /> : <SavingsView />}
    </div>
  );
};
