/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  ShieldCheck,
  Download,
  Upload,
  Database,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Server,
  FileJson,
  Trash2,
  Info,
  Share2,
  Copy,
  Check,
  Smartphone
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';
import { PWAInstallButton } from './PWAInstallButton';

const SHARED_APP_URL = 'https://ais-pre-wcg6gqkxe6t7wd56gasv2l-610409717430.europe-west3.run.app';

export const SettingsDataView: React.FC = () => {
  const {
    transactions,
    bills,
    budgets,
    reserves,
    savingsGoals,
    settings,
    loadSampleData,
    resetToCleanData,
    exportBackupJSON,
    importBackupJSON,
  } = useFinanzio();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [showConfirmSample, setShowConfirmSample] = useState(false);
  const [pendingRestoreContent, setPendingRestoreContent] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const demoUrl =
    typeof window !== 'undefined' && window.location.origin
      ? `${window.location.origin}/?demo=1`
      : `${SHARED_APP_URL}/?demo=1`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(demoUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setImportStatus({ success: false, message: 'Link konnte nicht automatisch kopiert werden – bitte manuell markieren.' });
    }
  };

  // Export JSON backup download
  const handleExport = () => {
    try {
      const jsonStr = exportBackupJSON();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `finanzio-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setImportStatus({ success: true, message: 'Sicherung wurde erfolgreich heruntergeladen.' });
    } catch {
      setImportStatus({ success: false, message: 'Fehler beim Exportieren der Sicherung.' });
    }
  };

  // Read JSON backup file and open inline confirmation modal
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        setPendingRestoreContent(content);
      } else {
        setImportStatus({ success: false, message: 'Die Sicherungsdatei ist leer.' });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.onerror = () => {
      setImportStatus({ success: false, message: 'Die Sicherungsdatei konnte nicht gelesen werden.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const confirmRestoreBackup = () => {
    if (!pendingRestoreContent) return;
    const res = importBackupJSON(pendingRestoreContent);
    if (res.success) {
      setImportStatus({ success: true, message: 'Sicherung wurde erfolgreich wiederhergestellt!' });
    } else {
      setImportStatus({ success: false, message: res.error || 'Ungültiges Dateiformat.' });
    }
    setPendingRestoreContent(null);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
          Einstellungen & Daten
        </h1>
        <p className="text-xs text-slate-500">
          Datensicherung, Datenmodus und Schnittstellen
        </p>
      </div>

      {/* 1. Privacy & Storage Guarantee */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-emerald-800">
          <ShieldCheck className="w-5 h-5 text-emerald-700" />
          <h2 className="font-bold text-slate-900 text-sm">Privat & lokal gespeichert</h2>
        </div>

        <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
          <li>Gespeichert im Webbrowser (LocalStorage).</li>
          <li>Keine Weitergabe an Fremdserver oder Tracker.</li>
        </ul>

        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-700 font-mono">
          <span>Gespeichert:</span>
          <span>
            {transactions.length} Buchungen · {bills.length} Rechnungen · {savingsGoals.length} Sparziele
          </span>
        </div>
      </div>

      {/* Standalone PWA App Card */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-[#0C3829]" />
          <h2 className="font-bold text-slate-900 text-sm">Als eigenständige App (PWA) nutzen</h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Installiere Finanzio direkt auf dem Startbildschirm (Handy) oder Desktop – ganz ohne Google AI Studio, ohne Browserleiste und auch offline nutzbar.
        </p>
        <PWAInstallButton variant="card" alwaysShowGuide />
      </div>

      {/* Shareable Demo Link */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-[#0C3829]" />
          <h2 className="font-bold text-slate-900 text-sm">Demo-Link (?demo=1) für Präsentationen</h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Mit <strong>?demo=1</strong> startet Finanzio immer sauber mit Beispieldaten – ideal zum Vorführen, ohne dass eigene Daten verändert werden.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            readOnly
            value={demoUrl}
            onClick={e => (e.target as HTMLInputElement).select()}
            className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 select-all focus:outline-hidden"
          />
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            {copiedLink ? <Check className="w-4 h-4 text-lime-400" /> : <Copy className="w-4 h-4 text-lime-400" />}
            <span>{copiedLink ? 'Demo-Link kopiert' : 'Demo-Link kopieren'}</span>
          </button>
        </div>
      </div>

      {/* 2. Backup & Restore (JSON Export / Import) */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#0C3829]" />
          <h2 className="font-bold text-slate-900 text-sm">Datensicherung</h2>
        </div>
        <p className="text-xs text-slate-500">
          Exportiere eine Sicherung als Datei oder spiele eine bestehende ein.
        </p>

        {importStatus && (
          <div
            className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
              importStatus.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {importStatus.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{importStatus.message}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Export Button */}
          <button
            onClick={handleExport}
            className="py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-lime-400" />
            <span>Sicherung herunterladen (.json)</span>
          </button>

          {/* Import Button */}
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto py-2 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-slate-600" />
              <span>Sicherung einspielen</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Sample vs. Real Data Switcher */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <h2 className="font-bold text-slate-900 text-sm">Datenmodus</h2>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <button
            onClick={() => setShowConfirmSample(true)}
            className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Beispieldaten laden</span>
          </button>

          <button
            onClick={() => setShowConfirmReset(true)}
            className="py-2 px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Alle Daten leeren</span>
          </button>
        </div>
      </div>

      {/* 4. External Interfaces Transparency */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5">
        <h2 className="font-bold text-slate-900 text-sm">Schnittstellen-Status</h2>
        <div className="space-y-1.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="font-medium text-slate-800">Bankanbindung (Open Banking)</span>
            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[11px] font-semibold">
              Nicht verbunden (manuelle Erfassung)
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="font-medium text-slate-800">QR-Rechnungs- & Beleg-Import</span>
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-semibold">
              Aktiv (mit Überprüfung)
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="font-medium text-slate-800">Regelbasierter Sparhelfer</span>
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-semibold">
              Aktiv (reale Berechnungen)
            </span>
          </div>
        </div>
      </div>

      {/* Confirmation Modal: Load Sample Data */}
      {showConfirmSample && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base mb-2">
              Beispieldaten laden?
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Dadurch werden die aktuellen Daten durch das realitätsnahe Schweizer Beispielszenario (Miete, Krankenkasse Swica, Lohn, Sparziele) ersetzt.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowConfirmSample(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  loadSampleData();
                  setShowConfirmSample(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
              >
                Beispieldaten laden
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Reset to Clean Data */}
      {showConfirmReset && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base mb-2 text-rose-700">
              Alle Daten leeren?
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Möchtest du wirklich alle Buchungen, Rechnungen und Sparziele entfernen, um komplett mit deinen eigenen Daten zu starten? Lade vorher eine Sicherung herunter, falls du die Daten behalten möchtest.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowConfirmReset(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  resetToCleanData();
                  setShowConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Ja, alle Daten leeren
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Confirmation Modal: Restore JSON Backup */}
      {pendingRestoreContent && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span>Sicherung wiederherstellen?</span>
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Achtung: Das Wiederherstellen dieser Sicherung überschreibt alle aktuellen Daten in Finanzio. Möchtest du fortfahren?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setPendingRestoreContent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={confirmRestoreBackup}
                className="px-4 py-2 rounded-xl bg-[#0C3829] text-white text-xs font-semibold hover:bg-[#124332] cursor-pointer"
              >
                Ja, Sicherung einspielen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
