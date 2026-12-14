/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { X, CheckCircle2, AlertTriangle, Link2, PlusCircle, Check } from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { Bill, Transaction } from '../types';
import { formatCHF, formatDateCH, getTodayISO } from '../utils/formatters';

interface BillPayModalProps {
  bill: Bill | null;
  onClose: () => void;
}

export const BillPayModal: React.FC<BillPayModalProps> = ({ bill, onClose }) => {
  const { markBillAsPaid, transactions, reserves } = useFinanzio();
  const todayISO = getTodayISO();

  const [paymentDate, setPaymentDate] = useState(todayISO);
  const [payOption, setPayOption] = useState<'create_new' | 'link_existing' | 'use_reserve' | 'status_only'>('create_new');
  const [selectedExistingTxId, setSelectedExistingTxId] = useState<string>('');

  // Find candidate existing transactions sorted with best matches (category or amount) first
  const candidateTransactions = useMemo(() => {
    if (!bill) return [];
    const score = (t: Transaction) => {
      let s = 0;
      if (t.category === bill.category) s += 2;
      if (Math.abs(t.amount - bill.amount) < 0.05) s += 3;
      if (t.recurrence !== 'none') s += 1;
      return s;
    };
    return [...transactions]
      .filter(t => t.type === 'expense' && !t.isTransferToSavings && !t.linkedBillId)
      .sort((a, b) => score(b) - score(a))
      .slice(0, 8);
  }, [bill, transactions]);

  // Matching annual reserve with accumulated savings
  const matchingReserve = useMemo(() => {
    if (!bill) return null;
    return reserves.find(r => r.category === bill.category && r.accumulatedAmount > 0) || null;
  }, [bill, reserves]);

  const likelyMatch = useMemo(() => {
    if (!bill) return null;
    return (
      candidateTransactions.find(
        t => t.category === bill.category && Math.abs(t.amount - bill.amount) < 0.05
      ) || null
    );
  }, [bill, candidateTransactions]);

  if (!bill) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();

    if (payOption === 'create_new') {
      markBillAsPaid(bill.id, {
        createExpense: true,
        paymentDate,
      });
    } else if (payOption === 'use_reserve' && matchingReserve) {
      markBillAsPaid(bill.id, {
        createExpense: true,
        paymentDate,
        coveredByReserveId: matchingReserve.id,
      });
    } else if (payOption === 'link_existing' && selectedExistingTxId) {
      markBillAsPaid(bill.id, {
        createExpense: false,
        paymentDate,
        linkExistingTxId: selectedExistingTxId,
      });
    } else {
      markBillAsPaid(bill.id, {
        createExpense: false,
        paymentDate,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Rechnung als bezahlt markieren
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bill Summary Banner */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-3 mb-4">
          <div>
            <span className="font-bold text-slate-900 block">{bill.issuer}</span>
            <span className="text-slate-500">
              {bill.category} · Fällig war: {formatDateCH(bill.dueDate)}
            </span>
          </div>
          <span className="font-mono text-base font-bold text-slate-900">
            {formatCHF(bill.amount)}
          </span>
        </div>

        {/* Honest Disclaimer */}
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs mb-4 leading-relaxed">
          <strong>Wichtiger Hinweis:</strong> «Als bezahlt markieren» dokumentiert eine Zahlung in Finanzio und führt <strong>keine</strong> Banküberweisung aus.
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          {/* Payment Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tatsächliches Zahlungsdatum *
            </label>
            <input
              type="date"
              required
              value={paymentDate}
              onChange={e => setPaymentDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
            />
          </div>

          {/* Double Counting Protection Choice */}
          <div className="space-y-2 text-xs">
            <span className="font-semibold text-slate-800 block">
              Buchungsbehandlung (Schutz vor doppelter Zählung):
            </span>

            {/* Option 1: Create New Linked Expense */}
            <label className="p-3 rounded-xl border border-slate-200 hover:border-[#0C3829] flex items-start gap-3 cursor-pointer transition-colors">
              <input
                type="radio"
                name="payOption"
                checked={payOption === 'create_new'}
                onChange={() => setPayOption('create_new')}
                className="mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Neue verknüpfte Ausgabe anlegen ({formatCHF(bill.amount)})
                </span>
                <span className="text-slate-500 text-[11px] block mt-0.5">
                  Erstellt eine einmalige Ausgabe in der Kategorie «{bill.category}» und verknüpft sie fest mit dieser Rechnung.
                </span>
              </div>
            </label>

            {/* Option 2: Cover via Annual Reserve */}
            {matchingReserve && (
              <label className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:border-[#0C3829] flex items-start gap-3 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="payOption"
                  checked={payOption === 'use_reserve'}
                  onChange={() => setPayOption('use_reserve')}
                  className="mt-0.5"
                />
                <div>
                  <span className="font-semibold text-slate-900 block">
                    Aus Rücklage «{matchingReserve.title}» bezahlen
                  </span>
                  <span className="text-slate-600 text-[11px] block mt-0.5">
                    Angespart: {formatCHF(matchingReserve.accumulatedAmount)}.{' '}
                    {matchingReserve.accumulatedAmount >= bill.amount
                      ? 'Vollständig durch die Rücklage gedeckt – keine doppelte Belastung des Monatsbudgets.'
                      : `Restbetrag von ${formatCHF(bill.amount - matchingReserve.accumulatedAmount)} wird als Ausgabe erfasst.`}
                  </span>
                </div>
              </label>
            )}

            {/* Option 3: Link with existing recurring transaction */}
            {candidateTransactions.length > 0 && (
              <label className="p-3 rounded-xl border border-slate-200 hover:border-[#0C3829] flex items-start gap-3 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="payOption"
                  checked={payOption === 'link_existing'}
                  onChange={() => {
                    setPayOption('link_existing');
                    if (!selectedExistingTxId && candidateTransactions[0]) {
                      setSelectedExistingTxId(candidateTransactions[0].id);
                    }
                  }}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <span className="font-semibold text-slate-900 block">
                    Mit bestehender Buchung verknüpfen
                    {likelyMatch && (
                      <span className="ml-2 text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                        Treffer gefunden
                      </span>
                    )}
                  </span>
                  <span className="text-slate-500 text-[11px] block mt-0.5 mb-2">
                    Falls du bereits eine passende wiederkehrende Buchung hast, wird kein zweiter Betrag angelegt!
                  </span>

                  {payOption === 'link_existing' && (
                    <select
                      value={selectedExistingTxId}
                      onChange={e => setSelectedExistingTxId(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white focus:outline-hidden"
                    >
                      {candidateTransactions.map(tx => (
                        <option key={tx.id} value={tx.id}>
                          {tx.title} ({formatCHF(tx.amount)}) am {formatDateCH(tx.date)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </label>
            )}

            {/* Option 3: Only mark status as paid */}
            <label className="p-3 rounded-xl border border-slate-200 hover:border-[#0C3829] flex items-start gap-3 cursor-pointer transition-colors">
              <input
                type="radio"
                name="payOption"
                checked={payOption === 'status_only'}
                onChange={() => setPayOption('status_only')}
                className="mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Nur Rechnungsstatus auf «bezahlt» setzen
                </span>
                <span className="text-slate-500 text-[11px] block mt-0.5">
                  Es wird keine neue Ausgabe erzeugt (z.B. wenn die Zahlung extern oder aus separaten Mitteln erfolgte).
                </span>
              </div>
            </label>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 shadow-xs cursor-pointer"
            >
              Zahlung dokumentieren
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
