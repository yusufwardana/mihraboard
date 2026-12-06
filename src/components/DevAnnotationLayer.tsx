/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Dev-only annotation overlay for the board frontend.
 *
 * Purpose: reviewing the board UI during development — draw freehand
 * marks and drop numbered pins with notes on any part of the screen,
 * e.g. "geser kartu ini ke kiri", "warna ini kurang kontras".
 *
 * It is NOT a feature for mosque caretakers and NEVER touches the TV
 * board for normal viewers: the layer only mounts when the URL carries
 * `?annotate=1` (e.g. https://mihraboard.vercel.app/?annotate=1).
 * Without that flag the board renders exactly as before.
 *
 * Annotations are stored in localStorage on this device only
 * (`mihraboard_dev_annotations_v1`) — nothing is written to Supabase.
 * Export downloads them as JSON so they can be pasted into an issue.
 *
 * Controls: A toggles draw mode, Esc exits, toolbar (top-left) holds
 * pen / pin / eraser / undo / clear / export.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'mihraboard_dev_annotations_v1';

type Point = { x: number; y: number }; // normalized 0..1, resize-safe

type Stroke = {
  id: string;
  color: string;
  width: number;
  points: Point[];
};

type Pin = {
  id: string;
  x: number;
  y: number;
  text: string;
};

type SavedAnnotations = { strokes: Stroke[]; pins: Pin[] };

const COLORS = ['#F4C960', '#FFFFFF', '#FF6B6B', '#4ADE80', '#60A5FA'];
const WIDTHS = [3, 6, 10];

function loadSaved(): SavedAnnotations {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { strokes: [], pins: [] };
    const parsed = JSON.parse(raw) as SavedAnnotations;
    return {
      strokes: Array.isArray(parsed.strokes) ? parsed.strokes : [],
      pins: Array.isArray(parsed.pins) ? parsed.pins : [],
    };
  } catch {
    return { strokes: [], pins: [] };
  }
}

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function DevAnnotationLayer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>(() => loadSaved().strokes);
  const [pins, setPins] = useState<Pin[]>(() => loadSaved().pins);
  const [active, setActive] = useState(false);
  const [tool, setTool] = useState<'pen' | 'pin' | 'eraser'>('pen');
  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(WIDTHS[1]);
  const [editingPin, setEditingPin] = useState<Pin | null>(null);
  const [pinDraft, setPinDraft] = useState('');
  const drawingRef = useRef<Stroke | null>(null);
  const strokesRef = useRef(strokes);
  const pinsRef = useRef(pins);
  strokesRef.current = strokes;
  pinsRef.current = pins;

  // Persist on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ strokes, pins }));
    } catch {
      // Storage full/blocked: annotations stay in memory for this session.
    }
  }, [strokes, pins]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokesRef.current) {
      if (stroke.points.length === 0) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x * rect.width, stroke.points[0].y * rect.height);
      for (const p of stroke.points.slice(1)) {
        ctx.lineTo(p.x * rect.width, p.y * rect.height);
      }
      ctx.stroke();
    }
    // Stroke currently being drawn.
    const current = drawingRef.current;
    if (current && current.points.length > 0) {
      ctx.strokeStyle = current.color;
      ctx.lineWidth = current.width;
      ctx.beginPath();
      ctx.moveTo(current.points[0].x * rect.width, current.points[0].y * rect.height);
      for (const p of current.points.slice(1)) {
        ctx.lineTo(p.x * rect.width, p.y * rect.height);
      }
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    redraw();
  }, [strokes, pins, redraw]);

  useEffect(() => {
    const onResize = () => redraw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [redraw]);

  // Keyboard: A toggles draw mode, Esc exits (only while ?annotate=1 is on).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key.toLowerCase() === 'a') {
        setActive((prev) => !prev);
      } else if (e.key === 'Escape') {
        setActive(false);
        setEditingPin(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toPoint = (e: React.PointerEvent): Point => {
    const rect = wrapRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!active) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const p = toPoint(e);
    if (tool === 'pin') {
      const pin: Pin = { id: uid(), x: p.x, y: p.y, text: '' };
      setEditingPin(pin);
      setPinDraft('');
      return;
    }
    if (tool === 'eraser') {
      // Erase any stroke whose points come within ~14px of the pointer.
      const rect = wrapRef.current!.getBoundingClientRect();
      const px = p.x * rect.width;
      const py = p.y * rect.height;
      setStrokes((prev) =>
        prev.filter(
          (s) =>
            !s.points.some(
              (pt) =>
                Math.hypot(pt.x * rect.width - px, pt.y * rect.height - py) < 14,
            ),
        ),
      );
      return;
    }
    drawingRef.current = { id: uid(), color, width, points: [p] };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!active || !drawingRef.current) return;
    drawingRef.current.points.push(toPoint(e));
    redraw();
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    const done = drawingRef.current;
    drawingRef.current = null;
    if (done.points.length > 1) {
      setStrokes((prev) => [...prev, done]);
    }
    redraw();
  };

  const savePin = () => {
    if (!editingPin) return;
    const text = pinDraft.trim();
    if (text) {
      setPins((prev) => [...prev, { ...editingPin, text }]);
    }
    setEditingPin(null);
    setPinDraft('');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ strokes, pins }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mihraboard-dev-annotations.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const btnCls = (on: boolean) =>
    `px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer border transition-colors ${
      on
        ? 'bg-[#F4C960] text-black border-[#F4C960]'
        : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
    }`;

  return (
    <div
      ref={wrapRef}
      className={`fixed inset-0 z-40 ${active ? 'touch-none' : 'pointer-events-none'}`}
      aria-hidden={!active}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ pointerEvents: active ? 'auto' : 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      />

      {/* Numbered pins */}
      {pins.map((pin, i) => (
        <button
          key={pin.id}
          type="button"
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-[#F4C960] text-xs font-bold text-black shadow-lg cursor-pointer"
          style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
          title={pin.text}
          onClick={() => {
            setEditingPin(pin);
            setPinDraft(pin.text);
          }}
        >
          {i + 1}
        </button>
      ))}

      {/* Pin editor */}
      {editingPin && (
        <div
          className="absolute z-20 w-64 rounded-xl border border-[#D9AC4A]/50 bg-[#071812] p-3 shadow-2xl"
          style={{
            left: `${Math.min(90, editingPin.x * 100)}%`,
            top: `${Math.min(80, editingPin.y * 100)}%`,
          }}
        >
          <p className="text-xs font-bold text-[#F4C960]">Catatan dev</p>
          <textarea
            value={pinDraft}
            onChange={(e) => setPinDraft(e.target.value)}
            rows={3}
            placeholder="Contoh: geser kartu ini ke kiri 8px"
            className="mt-2 w-full rounded-lg border border-white/15 bg-black/40 p-2 text-xs text-slate-100 outline-none"
            autoFocus
          />
          <div className="mt-2 flex gap-2">
            <button type="button" className={btnCls(true)} onClick={savePin}>
              Simpan
            </button>
            <button
              type="button"
              className={btnCls(false)}
              onClick={() => {
                setPins((prev) => prev.filter((p) => p.id !== editingPin.id));
                setEditingPin(null);
              }}
            >
              Hapus pin
            </button>
            <button type="button" className={btnCls(false)} onClick={() => setEditingPin(null)}>
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Toolbar — always visible in annotate mode so the dev can enter it */}
      <div className="pointer-events-auto absolute left-2 top-2 z-20 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#D9AC4A]/50 bg-[#071812]/95 p-2 shadow-2xl">
        <span className="mr-1 rounded bg-[#F4C960] px-1.5 py-0.5 text-[10px] font-bold text-black">
          DEV
        </span>
        <button type="button" className={btnCls(active)} onClick={() => setActive((v) => !v)}>
          {active ? 'Coret: ON (A)' : 'Coret: OFF (A)'}
        </button>
        <button type="button" className={btnCls(tool === 'pen')} onClick={() => setTool('pen')}>
          Pena
        </button>
        <button type="button" className={btnCls(tool === 'pin')} onClick={() => setTool('pin')}>
          Pin catatan
        </button>
        <button
          type="button"
          className={btnCls(tool === 'eraser')}
          onClick={() => setTool('eraser')}
        >
          Hapus
        </button>
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Warna ${c}`}
            className={`h-5 w-5 rounded-full border-2 cursor-pointer ${
              color === c ? 'border-white' : 'border-transparent'
            }`}
            style={{ backgroundColor: c }}
            onClick={() => {
              setColor(c);
              setTool('pen');
            }}
          />
        ))}
        {WIDTHS.map((w) => (
          <button
            key={w}
            type="button"
            className={btnCls(width === w)}
            onClick={() => setWidth(w)}
          >
            {w}px
          </button>
        ))}
        <button
          type="button"
          className={btnCls(false)}
          onClick={() => setStrokes((prev) => prev.slice(0, -1))}
        >
          Undo
        </button>
        <button
          type="button"
          className={btnCls(false)}
          onClick={() => {
            setStrokes([]);
            setPins([]);
          }}
        >
          Bersihkan
        </button>
        <button type="button" className={btnCls(false)} onClick={exportJson}>
          Export JSON
        </button>
        {pins.length > 0 && (
          <span className="text-[11px] text-slate-400">
            {pins.length} catatan · klik pin untuk baca
          </span>
        )}
      </div>
    </div>
  );
}
