/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, Bill, CategoryBudget, AnnualReserve, SavingsGoal, ShoppingItem, MealDay, PantryItem, AppSettings } from '../types';
import { getTodayISO } from '../utils/formatters';

export function getInitialSampleData(): {
  transactions: Transaction[];
  bills: Bill[];
  budgets: CategoryBudget[];
  reserves: AnnualReserve[];
  savingsGoals: SavingsGoal[];
  shoppingItems: ShoppingItem[];
  mealPlans: MealDay[];
  pantryItems: PantryItem[];
  settings: AppSettings;
} {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = String(today.getMonth() + 1).padStart(2, '0');
  const ym = `${currentYear}-${currentMonth}`;

  // Helper dates relative to today
  const day1 = `${ym}-01`;
  const day3 = `${ym}-03`;
  const day5 = `${ym}-05`;
  const day7 = `${ym}-07`;
  const day8 = `${ym}-08`;
  const day10 = `${ym}-10`;

  // Due dates for bills
  const in3Days = new Date(today);
  in3Days.setDate(today.getDate() + 3);
  const in3DaysISO = in3Days.toISOString().split('T')[0];

  const in12Days = new Date(today);
  in12Days.setDate(today.getDate() + 12);
  const in12DaysISO = in12Days.toISOString().split('T')[0];

  const past2Days = new Date(today);
  past2Days.setDate(today.getDate() - 2);
  const past2DaysISO = past2Days.toISOString().split('T')[0];

  const past8Days = new Date(today);
  past8Days.setDate(today.getDate() - 8);
  const past8DaysISO = past8Days.toISOString().split('T')[0];

  const transactions: Transaction[] = [
    // Income
    {
      id: 'tx-inc-1',
      title: 'Monatslohn Hauptstelle',
      amount: 5600.00,
      type: 'income',
      category: 'Lohn und weitere Einnahmen',
      subcategory: 'Haupteinkommen (Lohn)',
      date: day1,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: 'Auszahlung Monatslohn inkl. Sozialabzüge',
      isSampleData: true,
    },
    {
      id: 'tx-inc-2',
      title: 'Nebenjob & IT-Beratung',
      amount: 400.00,
      type: 'income',
      category: 'Lohn und weitere Einnahmen',
      subcategory: 'Nebenverdienst',
      date: day5,
      recurrence: 'none',
      startDate: day5,
      note: 'Web-Unterstützung für Lokalkunden',
      isSampleData: true,
    },

    // Fixed recurring expenses
    {
      id: 'tx-fix-1',
      title: 'Wohnungsmiete & Nebenkosten',
      amount: 1680.00,
      type: 'expense',
      category: 'Miete und Wohnen',
      subcategory: 'Wohnungsmiete',
      date: day1,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: '3.5 Zimmer-Wohnung',
      isSampleData: true,
    },
    {
      id: 'tx-fix-2',
      title: 'Krankenkasse Grundversicherung (Swica)',
      amount: 385.00,
      type: 'expense',
      category: 'Versicherungen',
      subcategory: 'Krankenkasse Grundversicherung',
      date: day3,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: 'Franchise CHF 2500 mit Telmed-Modell',
      isSampleData: true,
    },
    {
      id: 'tx-fix-3',
      title: 'Handy & Glasfaser Internet (Sunrise)',
      amount: 89.00,
      type: 'expense',
      category: 'Handy, Internet und Abos',
      subcategory: 'Internet & TV daheim',
      date: day3,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: 'Kombirabatt Mobil + Glasfaser 1 Gbit/s',
      isSampleData: true,
    },
    {
      id: 'tx-fix-4',
      title: 'SBB Halbtax & Monatsverbund',
      amount: 175.00,
      type: 'expense',
      category: 'Auto und öffentliche Verkehrsmittel',
      subcategory: 'GA / Halbtax / öV-Abo',
      date: day1,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: 'Pendler-Monatspass',
      isSampleData: true,
    },
    {
      id: 'tx-fix-5',
      title: 'Netflix & Spotify Family',
      amount: 35.90,
      type: 'expense',
      category: 'Handy, Internet und Abos',
      subcategory: 'Streaming (Netflix, Spotify etc.)',
      date: day5,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: 'Monatliche Abokosten',
      isSampleData: true,
    },
    {
      id: 'tx-fix-6',
      title: 'Fitnessstudio Abo',
      amount: 79.00,
      type: 'expense',
      category: 'Handy, Internet und Abos',
      subcategory: 'Fitnessstudio',
      date: day1,
      recurrence: 'monthly',
      startDate: `${currentYear}-01-01`,
      note: 'Jahresvertrag monatlich belastet',
      isSampleData: true,
    },

    // Variable expenses for current month
    {
      id: 'tx-var-1',
      title: 'Migros Wocheneinkauf',
      amount: 145.20,
      type: 'expense',
      category: 'Lebensmittel',
      subcategory: 'Supermarkt (Migros/Coop/Aldi)',
      date: day3,
      recurrence: 'none',
      startDate: day3,
      note: 'Wocheneinkauf Früchte, Gemüse, Milchprodukte',
      isSampleData: true,
    },
    {
      id: 'tx-var-2',
      title: 'Coop Bio-Frischeinkauf',
      amount: 72.80,
      type: 'expense',
      category: 'Lebensmittel',
      subcategory: 'Supermarkt (Migros/Coop/Aldi)',
      date: day7,
      recurrence: 'none',
      startDate: day7,
      note: 'NaturaPlan Bio Fleisch & Brot',
      isSampleData: true,
    },
    {
      id: 'tx-var-3',
      title: 'Abendessen mit Freunden im Restaurant',
      amount: 170.00,
      type: 'expense',
      category: 'Freizeit und Restaurants',
      subcategory: 'Restaurants & Café',
      date: day5,
      recurrence: 'none',
      startDate: day5,
      note: 'Italienisches Restaurant Trattoria',
      isSampleData: true,
    },
    {
      id: 'tx-var-4',
      title: 'Kino & Drinks',
      amount: 85.00,
      type: 'expense',
      category: 'Freizeit und Restaurants',
      subcategory: 'Kino, Konzerte & Kultur',
      date: day8,
      recurrence: 'none',
      startDate: day8,
      note: 'Kinotickets & Getränke (Freizeitbudget nun bei 85%!)',
      isSampleData: true,
    },
    {
      id: 'tx-var-5',
      title: 'Apotheke Sun Store Vitamine',
      amount: 32.50,
      type: 'expense',
      category: 'Gesundheit',
      subcategory: 'Medikamente & Apotheke',
      date: day10,
      recurrence: 'none',
      startDate: day10,
      note: 'Schmerztabletten und Magnesium',
      isSampleData: true,
    },
    {
      id: 'tx-var-paid-bill',
      title: 'Rechnung: Zahnarzt Dr. Weber',
      amount: 195.00,
      type: 'expense',
      category: 'Gesundheit',
      subcategory: 'Zahnarzt',
      date: past8DaysISO,
      recurrence: 'none',
      startDate: past8DaysISO,
      linkedBillId: 'bill-4',
      note: 'Jährliche Dentalhygiene - verknüpft mit bezahlter Rechnung',
      isSampleData: true,
    }
  ];

  const bills: Bill[] = [
    {
      id: 'bill-1',
      issuer: 'Kantonale Steuerverwaltung',
      invoiceNumber: 'ST-2026-98124',
      amount: 650.00,
      category: 'Steuern',
      issueDate: day1,
      dueDate: in3DaysISO,
      status: 'open',
      note: '3. Akontorate Staats- und Gemeindesteuern',
      isSampleData: true,
    },
    {
      id: 'bill-2',
      issuer: 'Serafe AG',
      invoiceNumber: 'SER-449102-CH',
      amount: 335.00,
      category: 'Sonstiges',
      issueDate: day3,
      dueDate: in12DaysISO,
      status: 'open',
      note: 'Erhebungsstelle für Radio- und Fernsehabgabe',
      isSampleData: true,
    },
    {
      id: 'bill-3',
      issuer: 'Elektrizitätswerk Zürich (EWZ)',
      invoiceNumber: 'EWZ-Q3-7721',
      amount: 142.00,
      category: 'Miete und Wohnen',
      issueDate: `${currentYear}-10-15`,
      dueDate: past2DaysISO,
      status: 'open',
      note: 'Strom Quartalsabrechnung – Achtung: Fälligkeitsdatum überschritten',
      isSampleData: true,
    },
    {
      id: 'bill-4',
      issuer: 'Zahnarztpraxis Dr. med. dent. Weber',
      invoiceNumber: 'ZH-8819',
      amount: 195.00,
      category: 'Gesundheit',
      issueDate: `${currentYear}-10-20`,
      dueDate: past2DaysISO,
      status: 'paid',
      paidDate: past8DaysISO,
      linkedTransactionId: 'tx-var-paid-bill',
      note: 'Dentalhygiene & Kontrolle (ordnungsgemäss bezahlt und verbucht)',
      isSampleData: true,
    }
  ];

  const budgets: CategoryBudget[] = [
    { category: 'Lebensmittel', monthlyBudget: 600.00 },
    { category: 'Freizeit und Restaurants', monthlyBudget: 300.00 }, // Currently 255.00 spent -> 85%! Triggers 80% rule
    { category: 'Handy, Internet und Abos', monthlyBudget: 220.00 },
    { category: 'Auto und öffentliche Verkehrsmittel', monthlyBudget: 250.00 },
    { category: 'Gesundheit', monthlyBudget: 250.00 },
    { category: 'Sonstiges', monthlyBudget: 200.00 },
    { category: 'Miete und Wohnen', monthlyBudget: 1850.00 },
    { category: 'Versicherungen', monthlyBudget: 450.00 },
    { category: 'Steuern', monthlyBudget: 650.00 },
  ];

  const reserves: AnnualReserve[] = [
    {
      id: 'res-1',
      title: 'Serafe Radio/TV Jahresgebühr',
      totalAnnualAmount: 336.00,
      dueMonth: 12,
      monthlyRate: 28.00,
      accumulatedAmount: 280.00,
      category: 'Sonstiges',
      note: 'Wird im Dezember fällig. CHF 28/Mt. Rücklage verhindert Finanzloch zum Jahresende.',
    },
    {
      id: 'res-2',
      title: 'Privathaftpflicht & Hausratversicherung',
      totalAnnualAmount: 480.00,
      dueMonth: 6,
      monthlyRate: 40.00,
      accumulatedAmount: 200.00,
      category: 'Versicherungen',
      note: 'Jahresprämie fällig im Juni.',
    },
    {
      id: 'res-3',
      title: 'Steuern Jahresausgleich Rücklage',
      totalAnnualAmount: 6000.00,
      dueMonth: 11,
      monthlyRate: 500.00,
      accumulatedAmount: 4500.00,
      category: 'Steuern',
      note: 'Monatlich CHF 500 auf separates Sparkonto zurücklegen.',
    }
  ];

  const savingsGoals: SavingsGoal[] = [
    {
      id: 'sg-1',
      name: 'Notgroschen (3 Monatsausgaben)',
      targetAmount: 12000.00,
      currentAmount: 7400.00,
      targetDate: `${currentYear + 1}-12-31`,
      plannedMonthlyAmount: 350.00,
      category: 'Sicherheit',
      note: 'Für unvorhergesehene Ausgaben, Autoreparatur oder Selbstbehalte.',
      isSampleData: true,
    },
    {
      id: 'sg-2',
      name: 'Traumurlaub Japan',
      targetAmount: 3500.00,
      currentAmount: 1600.00,
      targetDate: `${currentYear + 1}-09-30`,
      plannedMonthlyAmount: 200.00,
      category: 'Urlaub',
      note: 'Flug, Shinkansen Pass & Hotels.',
      isSampleData: true,
    },
    {
      id: 'sg-3',
      name: 'Neues Arbeits-Notebook',
      targetAmount: 1800.00,
      currentAmount: 1250.00,
      targetDate: `${currentYear + 1}-03-31`,
      plannedMonthlyAmount: 150.00,
      category: 'Elektronik',
      note: 'Ersatz für 6 Jahre altes Gerät.',
      isSampleData: true,
    }
  ];

  const shoppingItems: ShoppingItem[] = [
    { id: 'shop-1', name: 'Schweizer Bio-Eier 6er', quantity: '1 Schachtel', estimatedPrice: 4.20, isCompleted: true, category: 'Kühlregal' },
    { id: 'shop-2', name: 'Bio-Vollmilch 2L', quantity: '2 Liter', estimatedPrice: 3.60, isCompleted: true, category: 'Milchprodukte' },
    { id: 'shop-3', name: 'Appenzeller Käse AOP', quantity: '250g', estimatedPrice: 5.40, isCompleted: false, category: 'Käsetheke' },
    { id: 'shop-4', name: 'Schweizer Äpfel Gala', quantity: '1 kg', estimatedPrice: 3.90, isCompleted: false, category: 'Früchte & Gemüse' },
    { id: 'shop-5', name: 'Vollkorn-Spaghetti', quantity: '500g', estimatedPrice: 2.10, isCompleted: false, category: 'Vorrat' },
    { id: 'shop-6', name: 'Gemüse für Pfanne (Zucchetti, Peperoni, Rüebli)', quantity: '1 Bund', estimatedPrice: 7.80, isCompleted: false, category: 'Früchte & Gemüse' },
  ];

  const mealPlans: MealDay[] = [
    { day: 'Montag', dayShort: 'Mo', breakfast: 'Müsli mit frischen Äpfeln', lunch: 'Pasta mit Gemüsesauce', dinner: 'Vollkornbrot mit Käse & Tomatensalat' },
    { day: 'Dienstag', dayShort: 'Di', breakfast: 'Haferbrei mit Zimt & Beeren', lunch: 'Reste von Montag', dinner: 'Gemüsepfanne mit Reis' },
    { day: 'Mittwoch', dayShort: 'Mi', breakfast: 'Rührei & Vollkorntoast', lunch: 'Salatbowl mit Kichererbsen', dinner: 'Kartoffel-Gratin' },
    { day: 'Donnerstag', dayShort: 'Do', breakfast: 'Müsli & Früchte', lunch: 'Sandwich & Rohkost', dinner: 'Linsen-Curry mit Reis' },
    { day: 'Freitag', dayShort: 'Fr', breakfast: 'Früchte-Quark', lunch: 'Resten Linsen-Curry', dinner: 'Hausgemachte Gemüsepizza' },
    { day: 'Samstag', dayShort: 'Sa', breakfast: 'Grosses Schweizer Zmorge mit Zopf', lunch: 'Schneller Snack unterwegs', dinner: 'Raclette-Abend daheim' },
    { day: 'Sonntag', dayShort: 'So', breakfast: 'Pancakes mit Beeren', lunch: 'Sonntagsbraten oder vegetarischer Auflauf', dinner: 'Leichte Gemüsesuppe' },
  ];

  const pantryItems: PantryItem[] = [
    { id: 'p1', name: 'Basmati-Reis', quantity: '2 kg', category: 'Grundnahrungsmittel' },
    { id: 'p2', name: 'Penne Rigate & Spaghetti', quantity: '3 Packungen', category: 'Grundnahrungsmittel' },
    { id: 'p3', name: 'Olivenöl Extra Vergine', quantity: '1.5 Liter', category: 'Öle & Gewürze' },
    { id: 'p4', name: 'Pelati Dosen-Tomaten', quantity: '4 Dosen', category: 'Konserven' },
    { id: 'p5', name: 'Haferflocken fein', quantity: '1.5 kg', category: 'Frühstück' },
    { id: 'p6', name: 'Tiefkühl-Erbsen & Spinat', quantity: '2 Beutel', category: 'Tiefkühl' },
  ];

  const settings: AppSettings = {
    hasCompletedOnboarding: true,
    isUsingSampleData: true,
    currency: 'CHF',
    weeklyShoppingBudget: 150.00,
    browserNotificationsEnabled: false,
    monthlyIncomeTarget: 6000.00,
  };

  return {
    transactions,
    bills,
    budgets,
    reserves,
    savingsGoals,
    shoppingItems,
    mealPlans,
    pantryItems,
    settings,
  };
}

export function getCleanEmptyData(): ReturnType<typeof getInitialSampleData> {
  return {
    transactions: [],
    bills: [],
    budgets: [
      { category: 'Lebensmittel', monthlyBudget: 500.00 },
      { category: 'Freizeit und Restaurants', monthlyBudget: 250.00 },
      { category: 'Handy, Internet und Abos', monthlyBudget: 120.00 },
      { category: 'Miete und Wohnen', monthlyBudget: 1600.00 },
      { category: 'Versicherungen', monthlyBudget: 400.00 },
    ],
    reserves: [],
    savingsGoals: [],
    shoppingItems: [],
    mealPlans: [
      { day: 'Montag', dayShort: 'Mo', breakfast: '', lunch: '', dinner: '' },
      { day: 'Dienstag', dayShort: 'Di', breakfast: '', lunch: '', dinner: '' },
      { day: 'Mittwoch', dayShort: 'Mi', breakfast: '', lunch: '', dinner: '' },
      { day: 'Donnerstag', dayShort: 'Do', breakfast: '', lunch: '', dinner: '' },
      { day: 'Freitag', dayShort: 'Fr', breakfast: '', lunch: '', dinner: '' },
      { day: 'Samstag', dayShort: 'Sa', breakfast: '', lunch: '', dinner: '' },
      { day: 'Sonntag', dayShort: 'So', breakfast: '', lunch: '', dinner: '' },
    ],
    pantryItems: [],
    settings: {
      hasCompletedOnboarding: false,
      isUsingSampleData: false,
      currency: 'CHF',
      weeklyShoppingBudget: 120.00,
      browserNotificationsEnabled: false,
      monthlyIncomeTarget: 0,
    },
  };
}
