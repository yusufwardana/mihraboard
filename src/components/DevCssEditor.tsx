/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Dev-only visual CSS editor for the board frontend.
 *
 * Why this exists: annotating (drawing / pins) only records notes — it
 * does not change anything. When the founder is mid-build changing CSS,
 * he needs to click an element on the live page, edit its CSS, see the
 * change immediately, and get that change back into the code.
 *
 * Dev-only: mounted only when the URL carries `?annotate=1`, same flag
 * as the annotation overlay. Never mounted for normal viewers / the TV.
 *
 * How it works:
 * 1. Click "Pilih elemen", then click any element on the board. It gets
 *    a gold outline and its selector (tag + classes / id) is shown.
 * 2. Edit the CSS declarations in the textarea — applied live through
 *    an injected <style> tag, with !important so it beats utilities.
 * 3. "Simpan" stores the override in localStorage on this device
 *    (`mihraboard_dev_css_v1`) and it is re-applied on every reload
 *    while ?annotate=1 is on.
 * 4. "Export CSS" downloads all overrides as one .css file, and
 *    "Salin" copies it — paste it into src/index.css (or tell Muse
 *    to push it to the repo as src/dev-overrides.css).
 * The editor itself never writes to the repo: the browser has no
 * GitHub token. Committing stays a chat step with Muse.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'mihraboard_dev_css_v1';
const STYLE_ID = 'dev-css-overrides';

type Overrides = Record<string, string>; // selector -> declarations

const EDITABLE_PROPS = [
  'color',
  'background-color',
  'font-size',
  'font-weight',
  'padding',
  'margin',
  'gap',
  'border-radius',
  'border',
  'width',
  'height',
  'opacity',
  'text-align',
  'line-height',
  'letter-spacing',
  'display',
];

function loadOverrides(): Overrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Overrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function selectorFor(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  const tag = el.tagName.toLowerCase();
  const classes = Array.from(el.classList)
    .filter((c) => !c.startsWith('tv-') && c.length < 60)
    .slice(0, 3);
  if (classes.length > 0) return `${tag}.${classes.join('.')}`;
  const parent = el.parentElement;
  if (parent) {
    const siblings = Array.from(parent.children).filter(
      (s) => s.tagName === el.tagName,
    );
    const index = siblings.indexOf(el) + 1;
    return `${selectorFor(parent)} > ${tag}:nth-child(${index})`;
  }
  return tag;
}

function declarationsFromComputed(el: HTMLElement): string {
  const cs = getComputedStyle(el);
  const lines: string[] = [];
  for (const prop of EDITABLE_PROPS) {
    const value = cs.getPropertyValue(prop);
    if (value) lines.push(`${prop}: ${value};`);
  }
  return lines.join('\n');
}

function applyOverrides(overrides: Overrides) {
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  const css = Object.entries(overrides)
    .map(([selector, declarations]) => {
      const important = declarations
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => (d.endsWith('!important') ? d : `${d} !important`))
        .join(';\n  ');
      return `${selector} {\n  ${important};\n}`;
    })
    .join('\n\n');
  style.textContent = css;
}

export default function DevCssEditor() {
  const [overrides, setOverrides] = useState<Overrides>(() => loadOverrides());
  const [picking, setPicking] = useState(false);
  const [selector, setSelector] = useState('');
  const [cssText, setCssText] = useState('');
  const [savedNote, setSavedNote] = useState('');
  const highlightRef = useRef<HTMLDivElement | null>(null);
  const overridesRef = useRef(overrides);
  overridesRef.current = overrides;

  useEffect(() => {
    applyOverrides(overrides);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Storage blocked: overrides stay live for this session only.
    }
  }, [overrides]);

  const clearHighlight = useCallback(() => {
    highlightRef.current?.remove();
    highlightRef.current = null;
  }, []);

  // Picking: hover outlines the element, click selects it.
  useEffect(() => {
    if (!picking) {
      clearHighlight();
      return;
    }
    const onMove = (e: MouseEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (!el || el.closest('[data-dev-css-panel]')) {
        clearHighlight();
        return;
      }
      const rect = el.getBoundingClientRect();
      let box = highlightRef.current;
      if (!box) {
        box = document.createElement('div');
        box.style.cssText =
          'position:fixed;z-index:9998;pointer-events:none;border:2px solid #F4C960;background:rgba(244,201,96,.12);';
        document.body.appendChild(box);
        highlightRef.current = box;
      }
      box.style.left = `${rect.left}px`;
      box.style.top = `${rect.top}px`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-dev-css-panel]')) return;
      e.preventDefault();
      e.stopPropagation();
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (!el) return;
      const sel = selectorFor(el);
      setSelector(sel);
      setCssText(overridesRef.current[sel] ?? declarationsFromComputed(el));
      setPicking(false);
      setSavedNote('');
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('click', onClick, true);
      clearHighlight();
    };
  }, [picking, clearHighlight]);

  const saveOverride = () => {
    if (!selector.trim()) return;
    setOverrides((prev) => ({ ...prev, [selector.trim()]: cssText }));
    setSavedNote(`Tersimpan: ${selector.trim()} (di perangkat ini — export untuk masuk ke kode).`);
  };

  const deleteOverride = (sel: string) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[sel];
      return next;
    });
    if (sel === selector) {
      setSelector('');
      setCssText('');
    }
  };

  const exportCss = () => {
    const css = Object.entries(overrides)
      .map(([sel, decl]) => `${sel} {\n  ${decl.trim()}\n}`)
      .join('\n\n');
    const blob = new Blob([css || '/* belum ada override */\n'], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mihraboard-dev-overrides.css';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyCss = async () => {
    const css = Object.entries(overrides)
      .map(([sel, decl]) => `${sel} {\n  ${decl.trim()}\n}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(css);
      setSavedNote('CSS tersalin — tempel ke src/index.css, atau kirim ke saya untuk di-push ke repo.');
    } catch {
      setSavedNote('Gagal menyalin — pakai Export CSS saja.');
    }
  };

  const btnCls =
    'px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer border bg-white/5 text-slate-200 border-white/15 hover:bg-white/10 transition-colors';

  return (
    <div
      data-dev-css-panel
      className="fixed right-2 top-2 z-[9999] w-80 max-w-[calc(100vw-16px)] rounded-xl border border-[#D9AC4A]/50 bg-[#071812]/95 p-3 shadow-2xl"
    >
      <p className="text-xs font-bold text-[#F4C960]">
        DEV · Edit CSS langsung{' '}
        <span className="font-normal text-slate-400">(hanya ?annotate=1)</span>
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <button
          type="button"
          className={`${btnCls} ${picking ? '!bg-[#F4C960] !text-black !border-[#F4C960]' : ''}`}
          onClick={() => setPicking((v) => !v)}
        >
          {picking ? 'Klik elemen di layar…' : 'Pilih elemen'}
        </button>
        <button type="button" className={btnCls} onClick={exportCss}>
          Export CSS
        </button>
        <button type="button" className={btnCls} onClick={copyCss}>
          Salin CSS
        </button>
      </div>

      {selector && (
        <div className="mt-3">
          <p className="break-all font-mono text-[11px] text-slate-300">{selector}</p>
          <textarea
            value={cssText}
            onChange={(e) => setCssText(e.target.value)}
            rows={7}
            spellCheck={false}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/40 p-2 font-mono text-[11px] leading-relaxed text-slate-100 outline-none"
          />
          <div className="mt-2 flex gap-1.5">
            <button
              type="button"
              className="px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer border bg-[#F4C960] text-black border-[#F4C960]"
              onClick={saveOverride}
            >
              Simpan
            </button>
            <button type="button" className={btnCls} onClick={() => deleteOverride(selector)}>
              Hapus override ini
            </button>
          </div>
        </div>
      )}

      {Object.keys(overrides).length > 0 && (
        <div className="mt-3 border-t border-white/10 pt-2">
          <p className="text-[11px] font-bold text-slate-300">
            Override tersimpan ({Object.keys(overrides).length})
          </p>
          {Object.keys(overrides).map((sel) => (
            <div key={sel} className="mt-1 flex items-center justify-between gap-2">
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left font-mono text-[11px] text-slate-300 hover:text-white cursor-pointer"
                title={sel}
                onClick={() => {
                  setSelector(sel);
                  setCssText(overrides[sel]);
                  setSavedNote('');
                }}
              >
                {sel}
              </button>
              <button
                type="button"
                className="shrink-0 text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                onClick={() => deleteOverride(sel)}
              >
                hapus
              </button>
            </div>
          ))}
        </div>
      )}

      {savedNote && <p className="mt-2 text-[11px] leading-snug text-emerald-300">{savedNote}</p>}
      <p className="mt-2 text-[11px] leading-snug text-slate-500">
        Edit di sini langsung kelihatan di layar dan tersimpan di perangkat ini. Supaya masuk ke
        kode repo, Export/Salin CSS-nya lalu kirim ke saya — saya yang push sebagai
        src/dev-overrides.css.
      </p>
    </div>
  );
}
