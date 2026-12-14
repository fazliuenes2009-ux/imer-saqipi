/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Repeat,
  Paperclip,
  Trash2,
  Edit2,
  Calendar,
  FileText,
  X,
  ExternalLink
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { Transaction, Recurrence } from '../types';
import { formatCHF, formatDateCH, doesTransactionApplyToMonth, GERMAN_MONTHS } from '../utils/formatters';

interface TransactionsViewProps {
  onOpenNewTransaction: (type?: 'income' | 'expense') => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  onOpenNewTransaction,
  onEditTransaction,
}) => {
  const {
    transactions,
    deleteTransaction,
    allCategories,
    selectedYear,
    selectedMonth,
  } = useFinanzio();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [timeScope, setTimeScope] = useState<'month' | 'all'>('month');
  const [selectedAttachmentTx, setSelectedAttachmentTx] = useState<Transaction | null>(null);
  const [deleteConfirmTx, setDeleteConfirmTx] = useState<Transaction | null>(null);

  const currentMonthName = GERMAN_MONTHS[selectedMonth - 1];

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Time scope
      if (timeScope === 'month') {
        const applies = doesTransactionApplyToMonth(tx, selectedYear, selectedMonth);
        if (!applies) return false;
      }

      // Type filter
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }

      // Category filter
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
        return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesTitle = tx.title.toLowerCase().includes(term);
        const matchesCat = tx.category.toLowerCase().includes(term);
        const matchesSubcat = (tx.subcategory || '').toLowerCase().includes(term);
        const matchesNote = (tx.note || '').toLowerCase().includes(term);
        if (!matchesTitle && !matchesCat && !matchesSubcat && !matchesNote) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, timeScope, selectedYear, selectedMonth, typeFilter, categoryFilter, searchTerm]);

  // Aggregate stats for filtered view
  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach(tx => {
      if (tx.isTransferToSavings) return;
      if (tx.type === 'income') income += tx.amount;
      if (tx.type === 'expense') expense += tx.amount;
    });
    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  const recurrenceLabels: Record<Recurrence, string> = {
    none: 'Einmalig',
    weekly: 'Wöchentlich',
    monthly: 'Monatlich',
    quarterly: 'Vierteljährlich',
    yearly: 'Jährlich',
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Buchungen
          </h1>
          <p className="text-xs text-slate-500">
            Deine Einnahmen und Ausgaben im Überblick
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenNewTransaction('expense')}
            className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Ausgabe</span>
          </button>
          <button
            onClick={() => onOpenNewTransaction('income')}
            className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-lime-400" />
            <span>+ Einnahme</span>
          </button>
        </div>
      </div>
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Suchen nach Titel, Kategorie oder Notiz..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]/20 focus:border-[#0C3829]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Time Scope Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setTimeScope('month')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                timeScope === 'month' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {currentMonthName} {selectedYear}
            </button>
            <button
              onClick={() => setTimeScope('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                timeScope === 'all' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Alle Buchungen
            </button>
          </div>
        </div>

        {/* Secondary Filter Row: Type & Category */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Type Segmented buttons */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-medium mr-1">Typ:</span>
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                typeFilter === 'all' ? 'bg-[#0C3829] text-white font-semibold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Alle ({transactions.length})
            </button>
            <button
              onClick={() => setTypeFilter('expense')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                typeFilter === 'expense' ? 'bg-rose-700 text-white font-semibold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Ausgaben
            </button>
            <button
              onClick={() => setTypeFilter('income')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                typeFilter === 'income' ? 'bg-emerald-700 text-white font-semibold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Einnahmen
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Kategorie:</span>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-hidden"
            >
              <option value="all">Alle Kategorien</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Filter Strip */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-2 font-mono tabular-nums">
        <span>{filteredTransactions.length} Buchung(en) gefunden</span>
        <div className="flex items-center gap-4">
          <span className="text-emerald-700 font-semibold">
            + {formatCHF(totals.income)}
          </span>
          <span className="text-rose-700 font-semibold">
            - {formatCHF(totals.expense)}
          </span>
          <span className="font-bold text-slate-800">
            Saldo: {formatCHF(totals.balance)}
          </span>
        </div>
      </div>

      {/* Transactions Table / List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Keine Buchungen gefunden
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Passe deine Filterkriterien an oder erfasse eine neue Einnahme bzw. Ausgabe.
            </p>
            <button
              onClick={() => onOpenNewTransaction('expense')}
              className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
            >
              Erste Buchung erfassen
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTransactions.map(tx => {
              const isIncome = tx.type === 'income';
              const isRecurring = tx.recurrence !== 'none';

              return (
                <div
                  key={tx.id}
                  className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                >
                  {/* Left: Info */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isIncome ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900 truncate">{tx.title}</span>
                        {isRecurring && (
                          <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <Repeat className="w-3 h-3" />
                            {recurrenceLabels[tx.recurrence]}
                          </span>
                        )}
                        {tx.isTransferToSavings && (
                          <span className="text-[11px] font-medium text-blue-800 bg-blue-50 px-1.5 py-0.5 rounded">
                            Spartransfer
                          </span>
                        )}
                        {tx.linkedBillId && (
                          <span className="text-[11px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
                            Rechnungszahlung
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        <span>{formatDateCH(tx.date)}</span>
                        <span>·</span>
                        <span className="font-medium text-slate-700">{tx.category}</span>
                        {tx.subcategory && (
                          <>
                            <span>/</span>
                            <span>{tx.subcategory}</span>
                          </>
                        )}
                        {tx.note && (
                          <>
                            <span>·</span>
                            <span className="text-slate-400 truncate max-w-xs">{tx.note}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-12 sm:pl-0">
                    {/* Beleg Icon */}
                    {tx.attachmentDataUrl && (
                      <button
                        onClick={() => setSelectedAttachmentTx(tx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Beleg ansehen"
                      >
                        <Paperclip className="w-4 h-4 text-emerald-700" />
                      </button>
                    )}

                    <span
                      className={`font-mono text-base font-bold tabular-nums ${
                        isIncome ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? `+ ${formatCHF(tx.amount)}` : `- ${formatCHF(tx.amount)}`}
                    </span>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditTransaction(tx)}
                        className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                        title="Bearbeiten"
                        aria-label="Bearbeiten"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmTx(tx)}
                        className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Löschen"
                        aria-label="Löschen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attachment Preview Modal */}
      {selectedAttachmentTx && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="font-semibold text-slate-900 text-sm">
                Beleg: {selectedAttachmentTx.title}
              </h3>
              <button
                onClick={() => setSelectedAttachmentTx(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center p-2">
              {selectedAttachmentTx.attachmentDataUrl?.startsWith('data:image') ? (
                <img
                  src={selectedAttachmentTx.attachmentDataUrl}
                  alt="Beleg Vorschau"
                  className="max-h-96 object-contain rounded-lg shadow-xs"
                />
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  <FileText className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="font-medium text-slate-800">{selectedAttachmentTx.attachmentName || 'PDF Beleg'}</p>
                  <p className="text-[11px] text-slate-400 mt-1">PDF Dokument ist sicher hinterlegt.</p>
                </div>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setSelectedAttachmentTx(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Schliessen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal with Recurring Choice */}
      {deleteConfirmTx && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base mb-2">
              Buchung löschen?
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Möchtest du «<strong>{deleteConfirmTx.title}</strong>» ({formatCHF(deleteConfirmTx.amount)}) wirklich löschen?
            </p>

            {deleteConfirmTx.recurrence !== 'none' ? (
              <div className="space-y-2 mb-4">
                <p className="text-xs font-medium text-slate-700">
                  Dies ist eine wiederkehrende Buchung ({recurrenceLabels[deleteConfirmTx.recurrence]}):
                </p>
                <button
                  onClick={() => {
                    deleteTransaction(deleteConfirmTx.id);
                    setDeleteConfirmTx(null);
                  }}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-800 cursor-pointer"
                >
                  <span className="font-semibold block">Diesen und alle zukünftigen Einträge löschen</span>
                  <span className="text-[11px] text-slate-500">Entfernt die gesamte Wiederholungsreihe</span>
                </button>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeleteConfirmTx(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  deleteTransaction(deleteConfirmTx.id);
                  setDeleteConfirmTx(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Endgültig löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
