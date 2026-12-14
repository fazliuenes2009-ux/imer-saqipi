/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, Share, PlusSquare, CheckCircle2, X } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'sidebar' | 'card';
  alwaysShowGuide?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  alwaysShowGuide = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // If already running as an installed standalone PWA, hide install prompts
  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Finanzio läuft bereits als installierte App (Standalone-PWA) – auch offline nutzbar.</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuideModal(true);
  };

  if (!isInstallable && !isIOS && !alwaysShowGuide) {
    return null;
  }

  const buttonClasses =
    variant === 'sidebar'
      ? 'w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-lime-400/15 hover:bg-lime-400/25 text-lime-300 border border-lime-400/30 text-xs font-semibold transition-colors cursor-pointer'
      : variant === 'card'
      ? 'py-2 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer'
      : 'px-2.5 py-1 rounded-md bg-lime-400 text-[#0C3829] hover:bg-lime-300 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        {isIOS ? <Smartphone className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
        <span>{isInstallable ? 'App installieren' : isIOS ? 'Auf Home-Bildschirm' : 'Als PWA installieren'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-slate-800"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#0C3829] text-lime-400 flex items-center justify-center font-bold text-xs">
                  F
                </div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Finanzio als App installieren
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <p className="font-medium text-slate-800">
                  So öffnest du Finanzio direkt auf dem iPhone oder iPad ohne Browserleiste:
                </p>
                <ol className="space-y-2 list-decimal pl-4">
                  <li className="flex items-start gap-1.5">
                    <span>Tippe in Safari unten auf das <strong className="inline-flex items-center gap-1 text-slate-900"><Share className="w-3.5 h-3.5" /> Teilen-Symbol</strong>.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span>Wähle <strong className="inline-flex items-center gap-1 text-slate-900"><PlusSquare className="w-3.5 h-3.5" /> Zum Home-Bildschirm</strong>.</span>
                  </li>
                  <li>
                    <span>Tippe oben rechts auf <strong>Hinzufügen</strong>.</span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <p className="font-medium text-slate-800">
                  Öffne deinen öffentlichen App-Link (z.B. von Vercel) direkt im Browser – dort erscheint die direkte Installation:
                </p>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li><strong>Android (Chrome):</strong> Menü (⋮) → <strong>App installieren</strong> bzw. <strong>Zum Startbildschirm hinzufügen</strong>.</li>
                  <li><strong>Computer (Chrome / Edge):</strong> Oben rechts in der Adresszeile auf das <strong>Installieren-Symbol</strong> klicken.</li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold cursor-pointer"
            >
              Verstanden
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline-Modus – Finanzio läuft lokal weiter</span>
    </div>
  );
};
