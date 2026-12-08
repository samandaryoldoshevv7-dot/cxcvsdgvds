/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Moon, Sun } from 'lucide-react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { GuideWorkspace } from './components/guide/GuideWorkspace';
import { PanelWorkspace } from './components/panel/PanelWorkspace';
import { ShaharchaWorkspace } from './components/shaharcha/ShaharchaWorkspace';
import type { WorkspaceMode } from './types/lalanaar';

function RootShell() {
  const { mode, setMode, dark, setDark, toasts } = useAppState();

  const navItems: { id: WorkspaceMode; label: string }[] = [
    { id: 'shaharcha', label: 'Shaharcha 3D' },
    { id: 'panel', label: 'Ish paneli' },
    { id: 'guide', label: "Qo'llanma" },
    { id: 'original', label: 'Asl nusxa' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-14 px-4 lg:px-6 bg-[var(--surface)] border-b border-[var(--line)] flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          onClick={() => setMode('shaharcha')}
          className="font-display text-base font-bold tracking-tight text-[var(--brand)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Lal Anaar
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium overflow-x-auto no-scrollbar">
          {navItems.map((it) => {
            const active = mode === it.id;
            return (
              <button
                key={it.id}
                onClick={() => setMode(it.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--brand)] text-[var(--ink)] font-semibold'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {it.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary utility action (Light / Dark mode toggle) */}
        <div className="shrink-0">
          <button
            onClick={() => setDark(!dark)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap shrink-0"
            aria-label="Mavzuni almashtirish"
          >
            {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{dark ? "Yorug'" : "Qorong'i"}</span>
          </button>
        </div>
      </header>

      {/* Active Workspace */}
      <div className="flex-1">
        {mode === 'shaharcha' && <ShaharchaWorkspace />}
        {mode === 'panel' && <PanelWorkspace />}
        {mode === 'guide' && <GuideWorkspace />}
        {mode === 'original' && (
          <div className="h-[calc(100vh-56px)] flex flex-col">
            <div className="px-4 py-2 text-xs text-[var(--muted)] bg-[var(--surface)] border-b border-[var(--line)] flex items-center justify-between">
              <span>Asl nusxa (08.12.2026) — yangi «Ish paneli» va «Shaharcha 3D» bilan solishtirish uchun</span>
              <button onClick={() => setMode('panel')} className="font-semibold text-[var(--brand)] hover:underline">
                Yangi panelga qaytish →
              </button>
            </div>
            <iframe
              src="/assets/aistudio/ish-paneli-original_1fdfe868.html"
              title="Lal Anaar ish paneli asl nusxa"
              className="w-full flex-1 border-0 bg-white"
            />
          </div>
        )}
      </div>

      {/* Live Toast Feedback */}
      <div className="fixed bottom-16 lg:bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-3.5 py-2.5 rounded-lg text-xs font-medium shadow-lg border max-w-sm ${
              t.tone === 'err'
                ? 'bg-red-600 text-white border-red-700'
                : t.tone === 'ok'
                ? 'bg-emerald-700 text-white border-emerald-800'
                : t.tone === 'warn'
                ? 'bg-amber-600 text-white border-amber-700'
                : 'bg-[#141619] text-white border-zinc-800'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <RootShell />
    </AppStateProvider>
  );
}
