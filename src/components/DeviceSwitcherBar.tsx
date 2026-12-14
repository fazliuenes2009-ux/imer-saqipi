/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Smartphone, Monitor, Sparkles, RotateCcw } from 'lucide-react';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useFinanzio } from '../context/FinanzioContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from './PWAInstallButton';

export const DeviceSwitcherBar: React.FC = () => {
  const { deviceMode, setDeviceMode } = useDeviceMode();
  const { isDemoSession, settings, loadSampleData } = useFinanzio();
  const { isInstalled } = usePWAInstall();

  // In installed standalone PWA mode (non-demo), behave cleanly like a native app without preview bar
  if (isInstalled && !isDemoSession) {
    return null;
  }

  return (
    <div className="bg-[#09261C] border-b border-[#144A37] text-white py-1.5 px-4 text-xs select-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-emerald-200/80">
          <span className="font-semibold text-white">Finanzio</span>
          <span className="text-[11px] text-emerald-300/60 hidden sm:inline">· Schweizer Finanzhelfer</span>
          {(isDemoSession || settings.isUsingSampleData) && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wide bg-lime-400/15 text-lime-300 border border-lime-400/30 px-1.5 py-0.5 rounded">
                Demo-Version
              </span>
              <button
                type="button"
                onClick={loadSampleData}
                className="text-[11px] text-emerald-100 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded flex items-center gap-1 transition-colors cursor-pointer"
                title="Beispieldaten auf Anfang zurücksetzen"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden md:inline">Demo zurücksetzen</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton variant="compact" />

          <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg">
            <button
              onClick={() => setDeviceMode('auto')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer text-[11px] font-medium ${
                deviceMode === 'auto'
                  ? 'bg-lime-400 text-[#0C3829] font-bold shadow-xs'
                  : 'text-emerald-100/90 hover:text-white hover:bg-white/10'
              }`}
              title="Automatisch anpassen (je nach Bildschirm)"
            >
              <Sparkles className="w-3 h-3" />
              <span>Auto</span>
            </button>

            <button
              onClick={() => setDeviceMode('mobile')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer text-[11px] font-medium ${
                deviceMode === 'mobile'
                  ? 'bg-lime-400 text-[#0C3829] font-bold shadow-xs'
                  : 'text-emerald-100/90 hover:text-white hover:bg-white/10'
              }`}
              title="Telefon / Smartphone-Version (Touch-optimiert, 5-Tab Bar, Daumen-Bedienung)"
            >
              <Smartphone className="w-3 h-3" />
              <span>Telefon</span>
            </button>

            <button
              onClick={() => setDeviceMode('desktop')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer text-[11px] font-medium ${
                deviceMode === 'desktop'
                  ? 'bg-lime-400 text-[#0C3829] font-bold shadow-xs'
                  : 'text-emerald-100/90 hover:text-white hover:bg-white/10'
              }`}
              title="Computer / Desktop-Version (Breite Seitenleiste, Dashboard, Tastatur-Bedienung)"
            >
              <Monitor className="w-3 h-3" />
              <span>Computer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
