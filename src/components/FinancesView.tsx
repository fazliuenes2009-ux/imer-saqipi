/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TransactionsView } from './TransactionsView';
import { BillsView } from './BillsView';
import { ArrowLeftRight, Receipt, Plus } from 'lucide-react';
import { Transaction, Bill } from '../types';
import { useFinanzio } from '../context/FinanzioContext';

interface FinancesViewProps {
  onOpenNewTransaction: (type?: 'income' | 'expense') => void;
  onEditTransaction: (tx: Transaction) => void;
  onOpenNewBill: () => void;
  onEditBill: (bill: Bill) => void;
  onMarkBillPaid: (bill: Bill) => void;
  initialSubTab?: 'transactions' | 'bills';
}

export const FinancesView: React.FC<FinancesViewProps> = ({
  onOpenNewTransaction,
  onEditTransaction,
  onOpenNewBill,
  onEditBill,
  onMarkBillPaid,
  initialSubTab = 'transactions',
}) => {
  const [subTab, setSubTab] = useState<'transactions' | 'bills'>(initialSubTab);
  const { transactions, bills } = useFinanzio();

  const openBillsCount = bills.filter(b => b.status === 'open').length;

  return (
    <div className="space-y-4">
      {/* Clean Segmented Sub-Tab Switcher */}
      <div className="flex items-center justify-between gap-3 bg-white p-2 sm:p-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setSubTab('transactions')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              subTab === 'transactions'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4 text-emerald-700" />
            <span>Buchungen</span>
            <span className="text-xs text-slate-400 font-mono">({transactions.length})</span>
          </button>

          <button
            onClick={() => setSubTab('bills')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              subTab === 'bills'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Receipt className="w-4 h-4 text-amber-600" />
            <span>Rechnungen</span>
            {openBillsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                {openBillsCount} offen
              </span>
            )}
          </button>
        </div>

        {/* Quick Add Helper */}
        <div className="hidden sm:flex items-center gap-2">
          {subTab === 'transactions' ? (
            <button
              onClick={() => onOpenNewTransaction('expense')}
              className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-lime-400" />
              <span>Neue Buchung</span>
            </button>
          ) : (
            <button
              onClick={onOpenNewBill}
              className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-lime-400" />
              <span>Rechnung erfassen</span>
            </button>
          )}
        </div>
      </div>

      {/* Render Sub View */}
      {subTab === 'transactions' ? (
        <TransactionsView
          onOpenNewTransaction={onOpenNewTransaction}
          onEditTransaction={onEditTransaction}
        />
      ) : (
        <BillsView
          onOpenNewBill={onOpenNewBill}
          onEditBill={onEditBill}
          onMarkBillPaid={onMarkBillPaid}
        />
      )}
    </div>
  );
};
