import React, { useEffect, useId, useRef, useState } from 'react';

interface OverflowMenuProps {
  /** Accessible name of the "⋯" button. */
  label: string;
  /** Menu content. Clicking a button inside closes the menu. */
  children: React.ReactNode;
  className?: string;
}

/** A "⋯" button that opens a small panel with extra actions (compact header on phones). */
export const OverflowMenu: React.FC<OverflowMenuProps> = ({ label, children, className = '' }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        onClick={() => setOpen(o => !o)}
        aria-label={label}
        aria-expanded={open}
        aria-controls={menuId}
        title={label}
        className={`w-10 h-10 flex items-center justify-center rounded-lg border transition-colors ${
          open ? 'bg-slate-700 text-white border-slate-600' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute right-0 top-full mt-2 z-40 w-60 p-2 flex flex-col gap-2 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl"
          onClick={e => {
            if ((e.target as HTMLElement).closest('button')) setOpen(false);
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};
