/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { X, Paperclip, AlertCircle, Sparkles, CheckCircle2, FileText, Info, AlertTriangle } from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { Bill } from '../types';
import { getTodayISO, formatCHF, formatDateCH } from '../utils/formatters';
import { validateAttachment, fileToDataUrl, heuristicExtractBill } from '../utils/billScanner';

interface BillModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBill?: Bill | null;
}

export const BillModal: React.FC<BillModalProps> = ({
  isOpen,
  onClose,
  editingBill,
}) => {
  const { addBill, updateBill, allCategories, bills } = useFinanzio();
  const todayISO = getTodayISO();

  const [issuer, setIssuer] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Sonstiges');
  const [issueDate, setIssueDate] = useState(todayISO);
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<'open' | 'paid'>('open');
  const [note, setNote] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>();
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  // Auto-scan verification state
  const [isScanning, setIsScanning] = useState(false);
  const [scanVerificationNotice, setScanVerificationNotice] = useState<string | null>(null);
  const [showBillDetails, setShowBillDetails] = useState(false);
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);

  useEffect(() => {
    if (editingBill) {
      setIssuer(editingBill.issuer);
      setInvoiceNumber(editingBill.invoiceNumber || '');
      setAmount(editingBill.amount.toString());
      setCategory(editingBill.category);
      setIssueDate(editingBill.issueDate);
      setDueDate(editingBill.dueDate);
      setStatus(editingBill.status);
      setNote(editingBill.note || '');
      setAttachmentName(editingBill.attachmentName);
      setAttachmentDataUrl(editingBill.attachmentDataUrl);
      setShowBillDetails(Boolean(editingBill.invoiceNumber || editingBill.note || editingBill.attachmentName));
    } else {
      setIssuer('');
      setInvoiceNumber('');
      setAmount('');
      setCategory('Miete und Wohnen');
      setIssueDate(todayISO);
      const d = new Date();
      d.setDate(d.getDate() + 30);
      setDueDate(d.toISOString().split('T')[0]);
      setStatus('open');
      setNote('');
      setAttachmentName(undefined);
      setAttachmentDataUrl(undefined);
      setShowBillDetails(false);
    }
    setAttachmentError(null);
    setScanVerificationNotice(null);
    setConfirmDuplicate(false);
  }, [editingBill, isOpen, todayISO]);

  // Duplicate bill check (when adding a new bill)
  const potentialDuplicateBill = useMemo(() => {
    if (editingBill) return null;
    const normIssuer = issuer.trim().toLowerCase();
    const normInv = invoiceNumber.trim().toLowerCase();
    const parsed = parseFloat(amount);

    return bills.find(b => {
      if (normInv && b.invoiceNumber && b.invoiceNumber.trim().toLowerCase() === normInv) {
        return true;
      }
      if (
        normIssuer &&
        !isNaN(parsed) &&
        parsed > 0 &&
        dueDate &&
        b.issuer.trim().toLowerCase() === normIssuer &&
        Math.round(b.amount * 100) === Math.round(parsed * 100) &&
        b.dueDate === dueDate
      ) {
        return true;
      }
      return false;
    }) || null;
  }, [bills, editingBill, issuer, invoiceNumber, amount, dueDate]);

  useEffect(() => {
    setConfirmDuplicate(false);
  }, [issuer, invoiceNumber, amount, dueDate]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttachmentError(null);
    setScanVerificationNotice(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateAttachment(file);
    if (!validation.valid) {
      setAttachmentError(validation.error || 'Ungültige Datei');
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setAttachmentName(file.name);
      setAttachmentDataUrl(dataUrl);

      // Offer automatic scan
      setIsScanning(true);
      setTimeout(() => {
        const extracted = heuristicExtractBill(file.name);
        if (extracted.issuer && !issuer) setIssuer(extracted.issuer);
        if (extracted.amount && !amount) setAmount(extracted.amount.toString());
        if (extracted.category) setCategory(extracted.category);
        setIsScanning(false);
        setScanVerificationNotice(
          'Beleg erkannt: Bitte überprüfe die ausgelesenen Daten sorgfältig, bevor du die Rechnung speicherst.'
        );
      }, 400);
    } catch (err) {
      setAttachmentError('Fehler beim Einlesen des Belegs');
      setIsScanning(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!issuer.trim() || isNaN(parsedAmount) || parsedAmount <= 0 || !dueDate) return;
    if (potentialDuplicateBill && !confirmDuplicate) return;

    const payload = {
      issuer: issuer.trim(),
      invoiceNumber: invoiceNumber.trim() || undefined,
      amount: parsedAmount,
      category,
      issueDate,
      dueDate,
      status,
      note: note.trim() || undefined,
      attachmentName,
      attachmentDataUrl,
    };

    if (editingBill) {
      updateBill(editingBill.id, payload);
    } else {
      addBill(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {editingBill ? 'Rechnung bearbeiten' : 'Neue Rechnung erfassen'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scan verification notice */}
        {scanVerificationNotice && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Überprüfung erforderlich:</strong> {scanVerificationNotice}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Issuer & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rechnungssteller *
              </label>
              <input
                type="text"
                required
                value={issuer}
                onChange={e => setIssuer(e.target.value)}
                placeholder="z.B. Serafe AG, Swica oder Swisscom"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                autoFocus
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Betrag (CHF) *
              </label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono font-bold focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
              />
            </div>
          </div>

          {/* Due date & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fälligkeitsdatum *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden font-medium text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategorie
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-hidden"
              >
                {allCategories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Expandable Optional Details */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowBillDetails(!showBillDetails)}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>{showBillDetails ? '– Weniger Optionen' : '+ Beleg, Rechnungsnummer oder Notiz'}</span>
            </button>

            {showBillDetails && (
              <div className="mt-3 space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Rechnungsnummer (optional)
                    </label>
                    <input
                      type="text"
                      value={invoiceNumber}
                      onChange={e => setInvoiceNumber(e.target.value)}
                      placeholder="z.B. RE-2026-09"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Rechnungsdatum
                    </label>
                    <input
                      type="date"
                      value={issueDate}
                      onChange={e => setIssueDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Notiz (optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="z.B. Akontozahlung"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
                  />
                </div>

                {/* Beleg Upload */}
                <div>
                  <div className="flex items-center gap-2">
                    <label className="py-1.5 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{attachmentName ? 'Beleg ersetzen' : 'Beleg anhängen (Foto/PDF)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>

                    {attachmentName && (
                      <span className="text-xs text-emerald-800 bg-emerald-50 px-2 py-1 rounded truncate max-w-[160px]">
                        {attachmentName}
                      </span>
                    )}
                  </div>

                  {attachmentError && (
                    <p className="mt-1 text-xs text-rose-600">{attachmentError}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Duplicate Bill Warning */}
          {potentialDuplicateBill && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Mögliche doppelte Rechnung erkannt</span>
                  <span className="text-[11px] text-amber-800 block mt-0.5">
                    «{potentialDuplicateBill.issuer}» über {formatCHF(potentialDuplicateBill.amount)} (fällig am {formatDateCH(potentialDuplicateBill.dueDate)}
                    {potentialDuplicateBill.invoiceNumber ? `, Nr. ${potentialDuplicateBill.invoiceNumber}` : ''}) existiert bereits.
                  </span>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-medium text-amber-950 pt-1">
                <input
                  type="checkbox"
                  checked={confirmDuplicate}
                  onChange={e => setConfirmDuplicate(e.target.checked)}
                  className="rounded border-amber-400"
                />
                <span>Trotzdem als separate Rechnung speichern</span>
              </label>
            </div>
          )}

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
              disabled={Boolean(potentialDuplicateBill && !confirmDuplicate)}
              className={`px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-xs ${
                potentialDuplicateBill && !confirmDuplicate
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-[#0C3829] hover:bg-[#124332] cursor-pointer'
              }`}
            >
              {editingBill ? 'Rechnung aktualisieren' : 'Rechnung speichern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
