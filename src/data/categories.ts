/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CategoryDefinition {
  name: string;
  defaultType: 'income' | 'expense' | 'both';
  icon: string;
  subcategories: string[];
  suggestedBudget?: number;
}

export const DEFAULT_CATEGORIES: CategoryDefinition[] = [
  {
    name: 'Lohn und weitere Einnahmen',
    defaultType: 'income',
    icon: 'Briefcase',
    subcategories: ['Haupteinkommen (Lohn)', '13. Monatslohn', 'Bonus & Provisionen', 'Nebenverdienst', 'Renten & AHV', 'Zinserträge']
  },
  {
    name: 'Miete und Wohnen',
    defaultType: 'expense',
    icon: 'Home',
    subcategories: ['Wohnungsmiete', 'Nebenkosten', 'Strom & Energie', 'Möbel & Haushalt', 'Reparaturen', 'Parkplatz'],
    suggestedBudget: 1750
  },
  {
    name: 'Versicherungen',
    defaultType: 'expense',
    icon: 'ShieldCheck',
    subcategories: ['Krankenkasse Grundversicherung', 'Krankenkasse Zusatzversicherung', 'Privathaftpflicht & Hausrat', 'Rechtsschutz', 'Lebensversicherung'],
    suggestedBudget: 450
  },
  {
    name: 'Handy, Internet und Abos',
    defaultType: 'expense',
    icon: 'Smartphone',
    subcategories: ['Handyvertrag', 'Internet & TV daheim', 'Streaming (Netflix, Spotify etc.)', 'Software & Cloud', 'Zeitschriften & Zeitungen', 'Fitnessstudio'],
    suggestedBudget: 150
  },
  {
    name: 'Auto und öffentliche Verkehrsmittel',
    defaultType: 'expense',
    icon: 'Car',
    subcategories: ['GA / Halbtax / öV-Abo', 'Einzeltickets öV', 'Benzin / Diesel / Laden', 'Autoversicherung', 'Motorfahrzeugsteuer', 'Service & Wartung'],
    suggestedBudget: 280
  },
  {
    name: 'Lebensmittel',
    defaultType: 'expense',
    icon: 'ShoppingBag',
    subcategories: ['Supermarkt (Migros/Coop/Aldi)', 'Bäckerei & Metzgerei', 'Wochenmarkt', 'Vorratseinkauf', 'Haushaltsprodukte'],
    suggestedBudget: 550
  },
  {
    name: 'Freizeit und Restaurants',
    defaultType: 'expense',
    icon: 'Utensils',
    subcategories: ['Restaurants & Café', 'Ausgang & Bars', 'Sport & Hobbys', 'Kino, Konzerte & Kultur', 'Ausflüge & Kurztrips'],
    suggestedBudget: 300
  },
  {
    name: 'Gesundheit',
    defaultType: 'expense',
    icon: 'HeartPulse',
    subcategories: ['Zahnarzt', 'Medikamente & Apotheke', 'Arztrechnungen (Selbstbehalt)', 'Optiker & Brille', 'Therapie & Massage'],
    suggestedBudget: 150
  },
  {
    name: 'Bildung',
    defaultType: 'expense',
    icon: 'GraduationCap',
    subcategories: ['Kurse & Weiterbildung', 'Fachliteratur & Lehrmittel', 'Prüfungsgebühren', 'Seminare'],
    suggestedBudget: 100
  },
  {
    name: 'Kinder und Familie',
    defaultType: 'expense',
    icon: 'Baby',
    subcategories: ['Kita & Betreuung', 'Kinderkleider & Schuhe', 'Spielwaren & Freizeit', 'Schulbedarf', 'Taschengeld'],
    suggestedBudget: 200
  },
  {
    name: 'Steuern',
    defaultType: 'expense',
    icon: 'Landmark',
    subcategories: ['Kantons- & Gemeindesteuer', 'Direkte Bundessteuer', 'Verrechnungssteuer', 'Gebühren'],
    suggestedBudget: 600
  },
  {
    name: 'Ratenzahlungen',
    defaultType: 'expense',
    icon: 'CreditCard',
    subcategories: ['Privatkredit', 'Leasing', 'Kauf auf Rechnung / Raten', 'Kreditkartenabrechnung'],
    suggestedBudget: 0
  },
  {
    name: 'Sonstiges',
    defaultType: 'expense',
    icon: 'MoreHorizontal',
    subcategories: ['Geschenke & Spenden', 'Kleidung & Schuhe', 'Coiffeur & Kosmetik', 'Unvorhergesehenes'],
    suggestedBudget: 150
  }
];

export const ALL_CATEGORY_NAMES = DEFAULT_CATEGORIES.map(c => c.name);
