/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Info,
  RotateCcw,
  EyeOff,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useFinanzio } from '../context/FinanzioContext';

interface TipsHelperViewProps {
  onSelectTab: (tab: any) => void;
}

export const TipsHelperView: React.FC<TipsHelperViewProps> = ({ onSelectTab }) => {
  const { ruleBasedTips, dismissTip, resetDismissedTips } = useFinanzio();
  const [filterType, setFilterType] = useState<'all' | 'warning' | 'saving_tip' | 'info'>('all');
  const [showLimits, setShowLimits] = useState(false);

  const filteredTips = ruleBasedTips.filter(t => {
    if (filterType === 'all') return true;
    return t.type === filterType;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Spar-Tipps
          </h1>
          <p className="text-xs text-slate-500">
            Dein persönlicher Helfer für mehr Übersicht und Sparchancen
          </p>
        </div>

        <button
          onClick={resetDismissedTips}
          className="py-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>Ausgeblendete Tipps anzeigen</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-xl cursor-pointer ${
            filterType === 'all'
              ? 'bg-[#0C3829] text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Alle ({ruleBasedTips.length})
        </button>
        <button
          onClick={() => setFilterType('warning')}
          className={`px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1.5 ${
            filterType === 'warning'
              ? 'bg-amber-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Warnungen</span>
        </button>
        <button
          onClick={() => setFilterType('saving_tip')}
          className={`px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1.5 ${
            filterType === 'saving_tip'
              ? 'bg-emerald-700 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Tipps</span>
        </button>
      </div>

      {/* Tips Cards */}
      <div className="space-y-3">
        {filteredTips.length === 0 ? (
          <div className="bg-white p-10 text-center rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-2.5">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Alles im grünen Bereich!
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Deine Budgets stimmen und es stehen keine überfälligen Rechnungen an.
            </p>
          </div>
        ) : (
          filteredTips.map(tip => (
            <div
              key={tip.id}
              className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      tip.type === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {tip.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Lightbulb className="w-4 h-4" />
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">{tip.title}</h3>
                </div>

                <button
                  onClick={() => dismissTip(tip.id)}
                  className="p-1 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 text-xs flex items-center gap-1 cursor-pointer"
                  title="Ausblenden"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Ausblenden</span>
                </button>
              </div>

              {/* Natural helper copy */}
              <p className="text-xs text-slate-700 leading-relaxed">
                {tip.whatDetected}
              </p>

              {/* Helfer-Tipp */}
              <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-xs text-emerald-950 flex items-start gap-2">
                <span className="font-bold text-emerald-800 shrink-0">Tipp:</span>
                <span className="leading-relaxed">{tip.actionRecommendation}</span>
              </div>

              {/* Action Button & Base Note */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-[11px] text-slate-400">
                <span className="truncate">Basis: {tip.basedOn}</span>

                {tip.actionTab && (
                  <button
                    onClick={() => onSelectTab(tip.actionTab)}
                    className="py-1.5 px-3.5 rounded-xl bg-[#0C3829] hover:bg-[#124332] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <span>{tip.actionLabel || 'Ansehen'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      {/* Honest Limits of Automatic Saving Tips */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowLimits(prev => !prev)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-[#0C3829] shrink-0" />
            <span className="text-xs sm:text-sm font-semibold text-slate-900">
              Grenzen automatischer Spartipps – was diese Hinweise können und was nicht
            </span>
          </div>
          {showLimits ? (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </button>

        {showLimits && (
          <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-slate-100 text-xs text-slate-600 space-y-2.5 leading-relaxed">
            <p className="text-slate-700 font-medium">
              Die Tipps in Finanzio sind feste Rechenregeln auf Basis deiner Einträge – keine KI-Prognose und keine persönliche Finanzberatung:
            </p>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>
                <strong className="text-slate-800">Abhängig von deinen Eingaben:</strong> Fehlende oder falsch kategorisierte Buchungen verzerren die Auswertung (z.B. wenn Fixkosten nicht erfasst sind).
              </li>
              <li>
                <strong className="text-slate-800">Kein persönlicher Kontext:</strong> Die Regeln kennen weder vertragliche Kündigungsfristen noch deine Prioritäten oder beruflichen Veränderungen.
              </li>
              <li>
                <strong className="text-slate-800">Keine echten Marktvergleiche:</strong> Finanzio kennt keine aktuellen Krankenkassen-Prämien, Handy-Tarife oder Ladenpreise – Sparbeträge werden nie erfunden.
              </li>
              <li>
                <strong className="text-slate-800">Keine Steuer- oder Anlageberatung:</strong> Bei komplexen Fragen zu Steuern, Vorsorge oder Schulden ersetzt die App keine Fachperson.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
