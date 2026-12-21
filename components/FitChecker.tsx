import React from 'react';
import { FitReport } from '../utils/tileFit';

interface FitCheckerProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  /** Result for the open map; null while the checker is off. */
  report: FitReport | null;
}

const describe = (report: FitReport | null): { text: string; colour: string } => {
  if (!report) return { text: 'Marks the joints that do not fit', colour: 'text-slate-400' };
  const wrong = report.misfits.length, incomplete = report.incomplete.length;
  if (report.checked === 0 && incomplete === 0) return { text: 'Nothing to check yet: place tiles side by side', colour: 'text-slate-400' };
  if (wrong === 0 && incomplete === 0) return { text: 'All the tiles fit', colour: 'text-emerald-400' };
  const parts = [
    wrong > 0 && `${wrong} ${wrong === 1 ? 'joint does' : 'joints do'} not fit`,
    incomplete > 0 && `${incomplete} loose Long L ${incomplete === 1 ? 'cell' : 'cells'} (all 4 go together)`,
  ].filter(Boolean);
  return { text: parts.join('. '), colour: 'text-rose-400' };
};

/** Switch at the bottom of the palette that turns the fit checker on and off. */
export const FitChecker: React.FC<FitCheckerProps> = ({ enabled, onToggle, report }) => {
  const { text, colour } = describe(report);
  return (
    <div className="shrink-0 border-t border-slate-800 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <button
        role="switch"
        aria-checked={enabled}
        aria-describedby="fit-checker-status"
        onClick={() => onToggle(!enabled)}
        className="w-full flex items-center justify-between gap-3 pointer-coarse:py-2 text-sm font-semibold text-slate-200 hover:text-white transition-colors"
      >
        Checker
        <span
          aria-hidden="true"
          className={`relative w-10 h-6 rounded-full transition-colors ${enabled ? 'bg-brand-600' : 'bg-slate-700'}`}
        >
          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${enabled ? 'translate-x-4' : ''}`} />
        </span>
      </button>
      <p id="fit-checker-status" role="status" className={`mt-1 text-xs ${colour}`}>{text}</p>
    </div>
  );
};
