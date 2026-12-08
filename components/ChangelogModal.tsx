import React, { useEffect, useState } from 'react';
import { ChangelogRelease, parseChangelog, parseInline } from '../utils/changelog';
import { useDialog } from '../utils/useDialog';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const REPO_URL = 'https://github.com/luxar/Grid_Map_Tile_Generator';
/** Base for links to repo files (AGENTS.md...), which the app does not serve. */
const REPO_FILES_URL = `${REPO_URL}/blob/main/`;

const GROUP_STYLES: Record<string, string> = {
  Added: 'text-emerald-300 bg-emerald-950/50 border-emerald-500/30',
  Changed: 'text-sky-300 bg-sky-950/50 border-sky-500/30',
  Fixed: 'text-amber-300 bg-amber-950/50 border-amber-500/30',
  Removed: 'text-rose-300 bg-rose-950/50 border-rose-500/30',
};
const DEFAULT_GROUP_STYLE = 'text-slate-300 bg-slate-800 border-slate-700';

const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {parseInline(text).map((part, i) => {
      switch (part.type) {
        case 'bold':
          return <strong key={i} className="font-semibold text-slate-100">{part.text}</strong>;
        case 'code':
          return <code key={i} className="px-1 py-0.5 bg-slate-800 rounded-sm font-mono text-xs text-amber-300">{part.text}</code>;
        case 'link': {
          const href = /^https?:/.test(part.href) ? part.href : REPO_FILES_URL + part.href;
          return (
            <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="text-brand-300 underline hover:text-brand-200">
              {part.text}
            </a>
          );
        }
        default:
          return <React.Fragment key={i}>{part.text}</React.Fragment>;
      }
    })}
  </>
);

// Mounted only while open; the changelog text is loaded on demand so it stays out of the main bundle
export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose }) =>
  isOpen ? <ChangelogDialog onClose={onClose} /> : null;

const ChangelogDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialogRef = useDialog<HTMLDivElement>(true, onClose);
  const [releases, setReleases] = useState<ChangelogRelease[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    import('../CHANGELOG.md?raw')
      .then(module => { if (active) setReleases(parseChangelog(module.default)); })
      .catch(error => {
        console.error('Failed to load the changelog', error);
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="changelog-title"
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-slate-900 border border-slate-700 rounded-t-xl sm:rounded-xl shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 sm:p-6 border-b border-slate-800 flex justify-between items-center gap-4">
          <div>
            <h2 id="changelog-title" className="text-xl font-bold text-white">What's new</h2>
            <p className="text-xs text-slate-500 mt-1 font-mono">You are using v{__APP_VERSION__}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors" aria-label="Close the changelog" title="Close (Esc)">
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-8" aria-busy={!releases && !failed}>
          {failed && <p className="text-sm text-rose-400">The changelog could not be loaded.</p>}
          {!releases && !failed && <p className="text-sm text-slate-500">Loading…</p>}
          {releases?.map(release => (
            <section key={release.version} aria-labelledby={`changelog-${release.version}`}>
              <h3 id={`changelog-${release.version}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-2 mb-3 border-b border-slate-800">
                <span className="text-lg font-bold text-white">
                  {release.version === 'Unreleased' ? 'Latest changes' : `v${release.version}`}
                </span>
                {release.version === __APP_VERSION__ && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300 bg-brand-950/60 border border-brand-500/30 px-1.5 py-0.5 rounded-sm">Current</span>
                )}
                <span className="text-xs font-mono text-slate-500">
                  {release.date ?? 'not yet in a numbered version'}
                </span>
              </h3>
              {release.notes.map((note, i) => (
                <p key={i} className="text-sm text-slate-400 mb-3"><Inline text={note} /></p>
              ))}
              <div className="space-y-4">
                {release.groups.map((group, i) => (
                  <div key={`${group.title}-${i}`}>
                    {group.title && (
                      <h4 className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 mb-2 rounded-sm border ${GROUP_STYLES[group.title] ?? DEFAULT_GROUP_STYLE}`}>
                        {group.title}
                      </h4>
                    )}
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-300 marker:text-slate-600">
                      {group.items.map((item, j) => (
                        <li key={j}><Inline text={item} /></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6 border-t border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-3">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 pointer-coarse:min-h-10 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            title="Source code, issues and releases on GitHub (opens in a new tab)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            View on GitHub
          </a>
          <button
            onClick={onClose}
            className="px-6 py-2 pointer-coarse:min-h-10 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg border border-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
