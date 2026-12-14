/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { X, Paperclip, AlertTriangle } from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { Transaction, TransactionType, Recurrence } from '../types';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { getTodayISO, formatCHF, formatDateCH } from '../utils/formatters';
import { validateAttachment, fileToDataUrl } from '../utils/billScanner';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TransactionType;
  editingTransaction?: Transaction | null;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  initialType = 'expense',
  editingTransaction,
}) => {
  const { transactions, addTransaction, updateTransaction, allCategories, addCustomCategory } = useFinanzio();
  const todayISO = getTodayISO();

  const [type, setType] = useState<TransactionType>(initialType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Lebensmittel');
  const [subcategory, setSubcategory] = useState('');
  const [date, setDate] = useState(todayISO);
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [startDate, setStartDate] = useState(todayISO);
  const [endDate, setEndDate] = useState('');
  const [note, setNote] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>();
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  // Recurring edit choice: 'this' | 'future'
  const [editScope, setEditScope] = useState<'this' | 'future'>('this');

  // Simple vs Advanced toggle
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Custom Category prompt
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setSubcategory(editingTransaction.subcategory || '');
      setDate(editingTransaction.date);
      setRecurrence(editingTransaction.recurrence);
      setStartDate(editingTransaction.startDate || editingTransaction.date);
      setEndDate(editingTransaction.endDate || '');
      setNote(editingTransaction.note || '');
      setAttachmentName(editingTransaction.attachmentName);
      setAttachmentDataUrl(editingTransaction.attachmentDataUrl);
      setEditScope('this');
      setShowAdvanced(Boolean(editingTransaction.note || editingTransaction.attachmentName || editingTransaction.recurrence !== 'none'));
    } else {
      setType(initialType);
      setTitle('');
      setAmount('');
      setCategory(initialType === 'income' ? 'Lohn und weitere Einnahmen' : 'Lebensmittel');
      setSubcategory('');
      setDate(todayISO);
      setRecurrence('none');
      setStartDate(todayISO);
      setEndDate('');
      setNote('');
      setAttachmentName(undefined);
      setAttachmentDataUrl(undefined);
      setShowAdvanced(false);
    }
    setAttachmentError(null);
    setConfirmDuplicate(false);
  }, [editingTransaction, initialType, isOpen, todayISO]);

  // Duplicate check when adding a new transaction
  const potentialDuplicate = useMemo(() => {
    if (editingTransaction) return null;
    const parsed = parseFloat(amount);
    const cleanTitle = title.trim().toLowerCase();
    if (!cleanTitle || isNaN(parsed) || parsed <= 0) return null;

    return (
      transactions.find(tx => {
        const sameAmount = Math.abs(tx.amount - parsed) < 0.01;
        const sameDate = tx.date === date;
        const sameType = tx.type === type;
        const sameTitle = tx.title.trim().toLowerCase() === cleanTitle;
        const sameCategory = tx.category === category;
        return sameType && sameAmount && sameDate && (sameTitle || sameCategory);
      }) || null
    );
  }, [editingTransaction, transactions, title, amount, date, type, category]);

  useEffect(() => {
    setConfirmDuplicate(false);
  }, [title, amount, date, type, category]);

  if (!isOpen) return null;

  // Subcategories available for chosen category
  const currentCategoryDef = DEFAULT_CATEGORIES.find(c => c.name === category);
  const subcategories = currentCategoryDef ? currentCategoryDef.subcategories : [];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttachmentError(null);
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
    } catch (err) {
      setAttachmentError('Fehler beim Hochladen des Belegs');
    }
  };

  const handleAddCustomCat = () => {
    if (!newCatName.trim()) return;
    addCustomCategory(newCatName.trim());
    setCategory(newCatName.trim());
    setNewCatName('');
    setShowNewCatInput(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    if (potentialDuplicate && !confirmDuplicate) {
      return;
    }

    const payload = {
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      subcategory: subcategory.trim() || undefined,
      date,
      recurrence,
      startDate: recurrence !== 'none' ? startDate : date,
      endDate: recurrence !== 'none' && endDate ? endDate : undefined,
      note: note.trim() || undefined,
      attachmentName,
      attachmentDataUrl,
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload, editScope);
    } else {
      addTransaction(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {editingTransaction ? 'Buchung bearbeiten' : 'Neue Buchung erfassen'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Toggle: Expense vs Income */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                if (category === 'Lohn und weitere Einnahmen') setCategory('Lebensmittel');
              }}
              className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer text-center ${
                type === 'expense' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ausgabe
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('Lohn und weitere Einnahmen');
              }}
              className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer text-center ${
                type === 'income' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Einnahme
            </button>
          </div>

          {/* Title & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bezeichnung / Verwendungszweck *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={type === 'income' ? 'z.B. Monatslohn oder Nebenjob' : 'z.B. Migros Einkauf oder Miete'}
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

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Kategorie *</label>
                <button
                  type="button"
                  onClick={() => setShowNewCatInput(prev => !prev)}
                  className="text-[11px] text-[#0C3829] hover:underline cursor-pointer"
                >
                  + Eigene
                </button>
              </div>

              {showNewCatInput ? (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Neue Kategorie"
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomCat}
                    className="px-2 py-1 bg-[#0C3829] text-white rounded-lg text-xs font-medium cursor-pointer"
                  >
                    OK
                  </button>
                </div>
              ) : (
                <select
                  value={category}
                  onChange={e => {
                    setCategory(e.target.value);
                    setSubcategory('');
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-hidden"
                >
                  {allCategories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unterkategorie (optional)
              </label>
              {subcategories.length > 0 ? (
                <select
                  value={subcategory}
                  onChange={e => setSubcategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-hidden"
                >
                  <option value="">Keine Unterkategorie</option>
                  {subcategories.map(sc => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Freitext Unterkategorie"
                  value={subcategory}
                  onChange={e => setSubcategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
                />
              )}
            </div>
          </div>

          {/* Expandable Advanced Options */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>{showAdvanced ? '– Weniger Details' : '+ Datum, Wiederholung, Beleg oder Notiz'}</span>
            </button>

            {showAdvanced && (
              <div className="mt-3 space-y-3 pt-1">
                {/* Date & Recurrence */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Datum
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Wiederholung
                    </label>
                    <select
                      value={recurrence}
                      onChange={e => setRecurrence(e.target.value as Recurrence)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-hidden"
                    >
                      <option value="none">Einmalig</option>
                      <option value="weekly">Wöchentlich</option>
                      <option value="monthly">Monatlich (Fixkosten)</option>
                      <option value="quarterly">Vierteljährlich</option>
                      <option value="yearly">Jährlich</option>
                    </select>
                  </div>
                </div>

                {/* Recurring Dates Options (if recurring) */}
                {recurrence !== 'none' && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                    <span className="font-semibold text-slate-800 block">Zeitraum</span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-0.5">Start</label>
                        <input
                          type="date"
                          required
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-0.5">Ende (optional)</label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={e => setEndDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* If Editing a recurring transaction: Choice Dialog */}
                {editingTransaction && editingTransaction.recurrence !== 'none' && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-xs text-amber-900">
                    <span className="font-bold block">Änderung an Serie:</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="editScope"
                        value="this"
                        checked={editScope === 'this'}
                        onChange={() => setEditScope('this')}
                      />
                      <span>Nur diesen Eintrag</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="editScope"
                        value="future"
                        checked={editScope === 'future'}
                        onChange={() => setEditScope('future')}
                      />
                      <span>Diesen und alle zukünftigen</span>
                    </label>
                  </div>
                )}

                {/* Note */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Notiz (optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="Details oder Quittung"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
                  />
                </div>

                {/* Attachment upload */}
                <div>
                  <div className="flex items-center gap-2">
                    <label className="py-1.5 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{attachmentName ? 'Beleg ändern' : 'Beleg anhängen'}</span>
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

          {/* Duplicate booking guard */}
          {potentialDuplicate && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Mögliche doppelte Buchung erkannt</span>
                  <span className="text-amber-800 block mt-0.5">
                    «{potentialDuplicate.title}» über {formatCHF(potentialDuplicate.amount)} am{' '}
                    {formatDateCH(potentialDuplicate.date)} ist bereits erfasst.
                  </span>
                </div>
              </div>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmDuplicate}
                  onChange={e => setConfirmDuplicate(e.target.checked)}
                />
                <span>Ich möchte diesen Eintrag trotzdem nochmals erfassen</span>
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
              disabled={Boolean(potentialDuplicate && !confirmDuplicate)}
              className="px-5 py-2.5 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer"
            >
              {editingTransaction ? 'Änderungen speichern' : 'Buchung speichern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
