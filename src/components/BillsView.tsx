/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Plus,
  AlertCircle,
  Clock,
  CheckCircle2,
  Calendar,
  Paperclip,
  Trash2,
  Edit2,
  Search,
  Filter,
  Check,
  FileText,
  AlertTriangle,
  ArrowUpDown,
  X
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { Bill } from '../types';
import { formatCHF, formatDateCH, daysBetween, getTodayISO } from '../utils/formatters';

interface BillsViewProps {
  onOpenNewBill: () => void;
  onEditBill: (bill: Bill) => void;
  onMarkBillPaid: (bill: Bill) => void;
}

export const BillsView: React.FC<BillsViewProps> = ({
  onOpenNewBill,
  onEditBill,
  onMarkBillPaid,
}) => {
  const { bills, deleteBill } = useFinanzio();
  const todayISO = getTodayISO();

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'overdue' | 'paid'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'amount' | 'issuer'>('dueDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedAttachmentBill, setSelectedAttachmentBill] = useState<Bill | null>(null);
  const [deleteConfirmBill, setDeleteConfirmBill] = useState<Bill | null>(null);

  // Filter & sort logic
  const filteredBills = useMemo(() => {
    return bills.filter(b => {
      const days = daysBetween(todayISO, b.dueDate);
      const isOverdue = b.status === 'open' && days < 0;

      if (statusFilter === 'open' && b.status !== 'open') return false;
      if (statusFilter === 'paid' && b.status !== 'paid') return false;
      if (statusFilter === 'overdue' && !isOverdue) return false;

      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesIssuer = b.issuer.toLowerCase().includes(term);
        const matchesInv = (b.invoiceNumber || '').toLowerCase().includes(term);
        const matchesCat = b.category.toLowerCase().includes(term);
        const matchesNote = (b.note || '').toLowerCase().includes(term);
        if (!matchesIssuer && !matchesInv && !matchesCat && !matchesNote) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'dueDate') {
        cmp = a.dueDate.localeCompare(b.dueDate);
      } else if (sortBy === 'amount') {
        cmp = a.amount - b.amount;
      } else if (sortBy === 'issuer') {
        cmp = a.issuer.localeCompare(b.issuer);
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [bills, statusFilter, searchTerm, sortBy, sortDirection, todayISO]);

  // Counts for tabs
  const counts = useMemo(() => {
    let openCount = 0;
    let overdueCount = 0;
    let paidCount = 0;
    let totalOpenAmount = 0;

    bills.forEach(b => {
      const days = daysBetween(todayISO, b.dueDate);
      if (b.status === 'open') {
        openCount++;
        totalOpenAmount += b.amount;
        if (days < 0) overdueCount++;
      } else if (b.status === 'paid') {
        paidCount++;
      }
    });

    return { openCount, overdueCount, paidCount, totalOpenAmount };
  }, [bills, todayISO]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Rechnungen
          </h1>
          <p className="text-xs text-slate-500">
            Fälligkeiten im Blick behalten & Zahlungen festhalten
          </p>
        </div>

        <button
          onClick={onOpenNewBill}
          className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-lime-400" />
          <span>+ Rechnung erfassen</span>
        </button>
      </div>
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-[#0C3829] text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Alle ({bills.length})
            </button>
            <button
              onClick={() => setStatusFilter('open')}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'open'
                  ? 'bg-amber-500 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Offen ({counts.openCount})
            </button>
            <button
              onClick={() => setStatusFilter('overdue')}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                statusFilter === 'overdue'
                  ? 'bg-rose-600 text-white font-semibold'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Überfällig ({counts.overdueCount})</span>
            </button>
            <button
              onClick={() => setStatusFilter('paid')}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'paid'
                  ? 'bg-emerald-700 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Bezahlt ({counts.paidCount})
            </button>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Sortieren:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-hidden"
            >
              <option value="dueDate">Fälligkeit</option>
              <option value="amount">Betrag</option>
              <option value="issuer">Rechnungssteller</option>
            </select>
            <button
              onClick={() => setSortDirection(d => (d === 'asc' ? 'desc' : 'asc'))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
              title="Reihenfolge umkehren"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechnung suchen nach Rechnungssteller, Rechnungsnummer, Kategorie..."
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
      </div>

      {/* Bill List */}
      <div className="space-y-3">
        {filteredBills.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <Receipt className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Keine Rechnungen in dieser Ansicht
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Keine Rechnungen entsprechen den aktuellen Filterkriterien.
            </p>
            <button
              onClick={onOpenNewBill}
              className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
            >
              Neue Rechnung erfassen
            </button>
          </div>
        ) : (
          filteredBills.map(bill => {
            const days = daysBetween(todayISO, bill.dueDate);
            const isOverdue = bill.status === 'open' && days < 0;
            const isDueSoon = bill.status === 'open' && days >= 0 && days <= 5;
            const isPaid = bill.status === 'paid';

            return (
              <div
                key={bill.id}
                className={`p-4 sm:p-5 rounded-2xl border shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isOverdue
                    ? 'bg-rose-50/70 border-rose-200'
                    : isDueSoon
                    ? 'bg-amber-50/50 border-amber-200'
                    : isPaid
                    ? 'bg-white border-slate-200/70 opacity-90'
                    : 'bg-white border-slate-200/90'
                }`}
              >
                {/* Left: Bill Details */}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-base">{bill.issuer}</span>
                    {bill.invoiceNumber && (
                      <span className="text-xs text-slate-500 font-mono">#{bill.invoiceNumber}</span>
                    )}
                    {isPaid ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Bezahlt
                      </span>
                    ) : isOverdue ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Überfällig seit {Math.abs(days)} Tagen
                      </span>
                    ) : isDueSoon ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Fällig in {days} Tagen
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px]">
                        Offen
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                    <span className="font-medium text-slate-700">{bill.category}</span>
                    <span>·</span>
                    <span>Rechnungsdatum: {formatDateCH(bill.issueDate)}</span>
                    <span>·</span>
                    <span className={isOverdue ? 'font-bold text-rose-700' : 'text-slate-700'}>
                      Fälligkeit: {formatDateCH(bill.dueDate)}
                    </span>
                    {bill.paidDate && (
                      <>
                        <span>·</span>
                        <span className="text-emerald-700">Bezahlt am: {formatDateCH(bill.paidDate)}</span>
                      </>
                    )}
                  </div>

                  {bill.note && (
                    <div className="text-xs text-slate-500 italic">
                      {bill.note}
                    </div>
                  )}
                </div>

                {/* Right: Amount & Action Buttons */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="text-right">
                    <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900 block">
                      {formatCHF(bill.amount)}
                    </span>
                    {bill.linkedTransactionId && (
                      <span className="text-[10px] text-emerald-700 block">
                        Verknüpft mit Buchung
                      </span>
                    )}
                  </div>

                  {/* Attachment Button */}
                  {bill.attachmentDataUrl && (
                    <button
                      onClick={() => setSelectedAttachmentBill(bill)}
                      className="p-2 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer"
                      title="Beleg ansehen"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                  )}

                  {/* Payment Button */}
                  {bill.status === 'open' ? (
                    <button
                      onClick={() => onMarkBillPaid(bill)}
                      className="min-h-[40px] py-2 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center"
                    >
                      Als bezahlt markieren
                    </button>
                  ) : (
                    <div className="min-h-[40px] py-1 px-2 text-xs text-slate-400 font-medium flex items-center">
                      Dokumentiert
                    </div>
                  )}

                  {/* Edit & Delete */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditBill(bill)}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Bearbeiten"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmBill(bill)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Löschen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Attachment Preview Modal */}
      {selectedAttachmentBill && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="font-semibold text-slate-900 text-sm">
                Beleg: {selectedAttachmentBill.issuer} ({formatCHF(selectedAttachmentBill.amount)})
              </h3>
              <button
                onClick={() => setSelectedAttachmentBill(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center p-2">
              {selectedAttachmentBill.attachmentDataUrl?.startsWith('data:image') ? (
                <img
                  src={selectedAttachmentBill.attachmentDataUrl}
                  alt="Rechnungsbeleg"
                  className="max-h-96 object-contain rounded-lg shadow-xs"
                />
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  <FileText className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="font-medium text-slate-800">{selectedAttachmentBill.attachmentName || 'PDF Rechnung'}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Rechnungs-PDF ist sicher hinterlegt.</p>
                </div>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setSelectedAttachmentBill(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Schliessen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmBill && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base mb-2">
              Rechnung löschen?
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Möchtest du die Rechnung von <strong>{deleteConfirmBill.issuer}</strong> ({formatCHF(deleteConfirmBill.amount)}) wirklich löschen?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeleteConfirmBill(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  deleteBill(deleteConfirmBill.id);
                  setDeleteConfirmBill(null);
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
