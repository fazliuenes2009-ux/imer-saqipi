/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  ShoppingCart,
  Plus,
  Check,
  Trash2,
  Utensils,
  Package,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Edit2,
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { formatCHF, roundToRappen, getTodayISO } from '../utils/formatters';
import { ShoppingItem, MealDay, PantryItem } from '../types';

export const ShoppingMealView: React.FC = () => {
  const {
    shoppingItems,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearCompletedShoppingItems,
    commitShoppingListAsExpense,
    mealPlans,
    updateMealPlanDay,
    pantryItems,
    addPantryItem,
    deletePantryItem,
    budgetStatuses,
    settings,
    updateSettings,
  } = useFinanzio();

  const todayISO = getTodayISO();

  // Tab: 'shopping' | 'meals' | 'pantry'
  const [activeTab, setActiveTab] = useState<'shopping' | 'meals' | 'pantry'>('shopping');

  // Shopping input states
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Supermarkt');

  // Commit Shopping List Modal
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [commitActualAmount, setCommitActualAmount] = useState('');
  const [commitDate, setCommitDate] = useState(todayISO);
  const [commitNote, setCommitNote] = useState('Wocheneinkauf Supermarkt');

  // Edit Meal Plan Modal
  const [editingDay, setEditingDay] = useState<MealDay | null>(null);
  const [mealBreakfast, setMealBreakfast] = useState('');
  const [mealLunch, setMealLunch] = useState('');
  const [mealDinner, setMealDinner] = useState('');

  // Add Pantry Modal
  const [pantryName, setPantryName] = useState('');
  const [pantryQty, setPantryQty] = useState('');

  // Grocery Budget comparison
  const groceryBudgetStatus = useMemo(() => {
    return budgetStatuses.find(b => b.category === 'Lebensmittel');
  }, [budgetStatuses]);

  // Unbooked items & calculated sum (prevent double-counting already booked trips)
  const unbookedItems = useMemo(() => {
    return shoppingItems.filter(item => !item.isBooked);
  }, [shoppingItems]);

  const allItemsBooked = shoppingItems.length > 0 && unbookedItems.length === 0;

  const totalEstimatedShopping = useMemo(() => {
    return unbookedItems.reduce((sum, item) => sum + (item.estimatedPrice || 0), 0);
  }, [unbookedItems]);

  const remainingGroceryBudget = groceryBudgetStatus ? groceryBudgetStatus.remaining : 0;
  const fitsIntoBudget = totalEstimatedShopping <= remainingGroceryBudget;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    const price = parseFloat(itemPrice) || 0;
    addShoppingItem({
      name: itemName.trim(),
      quantity: itemQuantity.trim() || '1',
      estimatedPrice: price,
      isCompleted: false,
      category: itemCategory,
    });
    setItemName('');
    setItemQuantity('1');
    setItemPrice('');
  };

  const handleOpenCommit = () => {
    if (unbookedItems.length === 0) return;
    setCommitActualAmount(totalEstimatedShopping.toFixed(2));
    setShowCommitModal(true);
  };

  const handleCommitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const actual = parseFloat(commitActualAmount);
    if (isNaN(actual) || actual <= 0) return;

    commitShoppingListAsExpense(actual, commitDate, commitNote);
    setShowCommitModal(false);
  };

  const handleSaveMealDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDay) return;
    updateMealPlanDay(editingDay.dayShort, {
      breakfast: mealBreakfast.trim(),
      lunch: mealLunch.trim(),
      dinner: mealDinner.trim(),
    });
    setEditingDay(null);
  };

  const handleAddPantry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pantryName.trim()) return;
    addPantryItem({
      name: pantryName.trim(),
      quantity: pantryQty.trim() || '1 Packung',
      category: 'Vorrat',
    });
    setPantryName('');
    setPantryQty('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Einkauf & Mahlzeiten
          </h1>
          <p className="text-xs text-slate-500">
            Einkaufsliste, Wochenplan und Vorräte
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('shopping')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'shopping' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Liste ({shoppingItems.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('meals')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'meals' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Wochenplan</span>
          </button>
          <button
            onClick={() => setActiveTab('pantry')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pantry' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Vorräte ({pantryItems.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: SHOPPING LIST */}
      {activeTab === 'shopping' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (8 cols): Input & Shopping List */}
          <div className="lg:col-span-8 space-y-4">
            {/* Quick Add Form */}
            <form onSubmit={handleAddItem} className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <span className="text-xs font-bold text-slate-800 block">Artikel zur Einkaufsliste hinzufügen</span>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Artikel (z.B. Bio-Milch, Äpfel, Haferflocken)"
                  value={itemName}
                  onChange={e => setItemName(e.target.value)}
                  className="sm:col-span-5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                />
                <input
                  type="text"
                  placeholder="Menge (z.B. 1kg, 2L)"
                  value={itemQuantity}
                  onChange={e => setItemQuantity(e.target.value)}
                  className="sm:col-span-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden"
                />
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  placeholder="Geschätzter CHF Preis"
                  value={itemPrice}
                  onChange={e => setItemPrice(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-hidden"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 py-2 px-3 bg-[#0C3829] hover:bg-[#124332] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Hinzufügen</span>
                </button>
              </div>
            </form>

            {/* Shopping List Items */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">Aktuelle Artikel</span>
                  <span className="text-xs text-slate-400 font-mono">({shoppingItems.length})</span>
                </div>
                {shoppingItems.some(i => i.isCompleted) && (
                  <button
                    onClick={clearCompletedShoppingItems}
                    className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
                  >
                    Abgehakte entfernen
                  </button>
                )}
              </div>

              {shoppingItems.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  Deine Einkaufsliste ist leer. Füge oben benötigte Zutaten hinzu.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {shoppingItems.map(item => (
                    <div
                      key={item.id}
                      className={`p-3.5 flex items-center justify-between gap-3 text-xs transition-colors ${
                        item.isCompleted ? 'bg-slate-50/60 opacity-60' : 'hover:bg-slate-50/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleShoppingItem(item.id)}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                            item.isCompleted
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'border-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {item.isCompleted && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold text-slate-900 block truncate ${item.isCompleted ? 'line-through text-slate-400' : ''}`}>
                              {item.name}
                            </span>
                            {item.isBooked && (
                              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded shrink-0">
                                Verbucht
                              </span>
                            )}
                          </div>
                          <span className="text-slate-400 text-[11px]">{item.quantity}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-medium text-slate-700">
                          {formatCHF(item.estimatedPrice)}
                        </span>
                        <button
                          onClick={() => deleteShoppingItem(item.id)}
                          className="p-1 rounded-md text-slate-300 hover:text-rose-600 cursor-pointer"
                          title="Löschen"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (4 cols): Budget Check & Commit as Expense */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Budget-Abgleich</h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Geplanter Einkauf total:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {formatCHF(totalEstimatedShopping)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Restliches Monatsbudget (Lebensmittel):</span>
                  <span className="font-mono font-semibold text-slate-700">
                    {formatCHF(remainingGroceryBudget)}
                  </span>
                </div>
              </div>

              {/* Status Banner */}
              {fitsIntoBudget ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>Passt ins Budget:</strong> Nach diesem Einkauf verbleiben dir noch {formatCHF(remainingGroceryBudget - totalEstimatedShopping)} im Lebensmittelbudget.
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Achtung:</strong> Dieser Einkauf übersteigt dein restliches Lebensmittel-Monatsbudget um {formatCHF(totalEstimatedShopping - remainingGroceryBudget)}.
                  </div>
                </div>
              )}

              {/* Commit Button (guarded against double booking) */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  disabled={unbookedItems.length === 0}
                  onClick={handleOpenCommit}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0C3829] hover:bg-[#124332] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-lime-400" />
                  <span>
                    {allItemsBooked ? 'Einkauf bereits verbucht' : 'Einkauf als Ausgabe verbuchen'}
                  </span>
                </button>
                <p className="mt-2 text-[11px] text-slate-400 text-center">
                  {allItemsBooked
                    ? 'Bereits verbuchte Einkäufe können nicht erneut gebucht werden. Füge neue Artikel hinzu für den nächsten Einkauf.'
                    : 'Erfasst den tatsächlichen Betrag einmalig unter Lebensmittel.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MEALS WEEKLY PLAN */}
      {activeTab === 'meals' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">7-Tage-Mahlzeitenplan (Wochenplan)</h2>
            <span className="text-xs text-slate-500">Klicke auf einen Tag zum Bearbeiten</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {mealPlans.map(day => (
              <div
                key={day.dayShort}
                onClick={() => {
                  setEditingDay(day);
                  setMealBreakfast(day.breakfast);
                  setMealLunch(day.lunch);
                  setMealDinner(day.dinner);
                }}
                className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#0C3829] transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                    <span className="font-bold text-slate-900 text-xs">{day.day}</span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {day.dayShort}
                    </span>
                  </div>

                  <div className="space-y-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Zmorge / Frühstück:</span>
                      <span className="text-slate-700 font-medium">{day.breakfast || '–'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Zmittag / Mittag:</span>
                      <span className="text-slate-700 font-medium">{day.lunch || '–'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Znacht / Abend:</span>
                      <span className="text-slate-700 font-medium">{day.dinner || '–'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Bearbeiten</span>
                  <Edit2 className="w-3 h-3 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PANTRY / VORRÄTE */}
      {activeTab === 'pantry' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Vorratskammer (Was ist daheim da?)</h2>
              <p className="text-xs text-slate-500">Halte deine Vorräte fest, um doppelte Einkäufe zu verhindern.</p>
            </div>
          </div>

          {/* Add Pantry Form */}
          <form onSubmit={handleAddPantry} className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              required
              placeholder="Vorrat (z.B. Basmati-Reis, Spaghetti, Olivenöl)"
              value={pantryName}
              onChange={e => setPantryName(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
            />
            <input
              type="text"
              placeholder="Menge (z.B. 2 kg, 3 Dosen)"
              value={pantryQty}
              onChange={e => setPantryQty(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden"
            />
            <button
              type="submit"
              className="w-full sm:w-auto py-2 px-4 bg-[#0C3829] hover:bg-[#124332] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Vorrat erfassen</span>
            </button>
          </form>

          {/* Pantry List Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {pantryItems.map(p => (
              <div key={p.id} className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-900 block">{p.name}</span>
                  <span className="text-slate-400 text-[11px]">{p.quantity}</span>
                </div>
                <button
                  onClick={() => deletePantryItem(p.id)}
                  className="p-1 rounded-md text-slate-300 hover:text-rose-600 cursor-pointer"
                  title="Löschen"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Commit Shopping as Expense Modal */}
      {showCommitModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCommitSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Einkauf als Ausgabe verbuchen
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bestätige den tatsächlichen Einkaufsbetrag vom Kassabon. Dieser Betrag wird einmalig als Ausgabe in der Kategorie <strong>Lebensmittel</strong> erfasst.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tatsächlicher Gesamtbetrag (CHF) *
              </label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                required
                value={commitActualAmount}
                onChange={e => setCommitActualAmount(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-base font-mono font-bold focus:outline-hidden focus:ring-2 focus:ring-[#0C3829]"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Datum des Einkaufs *
              </label>
              <input
                type="date"
                required
                value={commitDate}
                onChange={e => setCommitDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notiz / Laden
              </label>
              <input
                type="text"
                value={commitNote}
                onChange={e => setCommitNote(e.target.value)}
                placeholder="z.B. Migros Wochenbedarf"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowCommitModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
              >
                Ausgabe unwiderruflich buchen
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Meal Plan Modal */}
      {editingDay && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveMealDay} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Menüplan für {editingDay.day} bearbeiten
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Zmorge / Frühstück
              </label>
              <input
                type="text"
                value={mealBreakfast}
                onChange={e => setMealBreakfast(e.target.value)}
                placeholder="z.B. Haferbrei mit Beeren oder Müsli"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Zmittag / Mittagessen
              </label>
              <input
                type="text"
                value={mealLunch}
                onChange={e => setMealLunch(e.target.value)}
                placeholder="z.B. Salatbowl oder Reste vom Vorabend"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Znacht / Abendessen
              </label>
              <input
                type="text"
                value={mealDinner}
                onChange={e => setMealDinner(e.target.value)}
                placeholder="z.B. Gemüsepizza, Pasta oder Linsen-Curry"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
              >
                Speichern
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
