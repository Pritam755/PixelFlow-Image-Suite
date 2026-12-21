import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check, Eraser, PenLine, Type, X } from 'lucide-react';

interface SignatureModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (dataUrl: string) => void;
}

const INK_COLORS = [
  { label: 'Black', value: '#0F172A' },
  { label: 'Navy', value: '#1E3A8A' },
  { label: 'Royal Blue', value: '#2563EB' },
];

export function SignatureModal({ open, onClose, onConfirm }: SignatureModalProps) {
  const [tab, setTab] = useState<'draw' | 'type'>('draw');
  const [color, setColor] = useState('#0F172A');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [typedName, setTypedName] = useState('');
  const [hasStroke, setHasStroke] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || tab !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  }, [open, tab]);

  if (!open) return null;

  function getCanvasCoords(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasCoords(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, strokeWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    setHasStroke(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasCoords(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  }

  function handlePointerUp() {
    drawingRef.current = false;
    lastPointRef.current = null;
  }

  function handleClear() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  }

  function handleInsert() {
    if (tab === 'draw') {
      const canvas = canvasRef.current;
      if (!canvas || !hasStroke) return;
      onConfirm(canvas.toDataURL('image/png'));
      onClose();
      return;
    }

    const clean = typedName.trim();
    if (!clean) return;
    const offscreen = document.createElement('canvas');
    offscreen.width = 640;
    offscreen.height = 180;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, offscreen.width, offscreen.height);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fontSize = 72;
    ctx.font = `italic 600 ${fontSize}px Georgia, "Times New Roman", serif`;
    while (ctx.measureText(clean).width > 580 && fontSize > 28) {
      fontSize -= 4;
      ctx.font = `italic 600 ${fontSize}px Georgia, "Times New Roman", serif`;
    }
    ctx.fillText(clean, offscreen.width / 2, offscreen.height / 2);
    onConfirm(offscreen.toDataURL('image/png'));
    onClose();
  }

  const canSubmit = tab === 'draw' ? hasStroke : typedName.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signature-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between">
          <h2
            id="signature-modal-title"
            className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
          >
            Create Signature
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close signature dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#0B1120]">
            <button
              type="button"
              onClick={() => setTab('draw')}
              className={`py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                tab === 'draw'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white shadow-sm'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Draw</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('type')}
              className={`py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                tab === 'type'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white shadow-sm'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Type</span>
            </button>
          </div>

          {/* Ink Color & Thickness */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">Ink:</span>
              {INK_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => setColor(swatch.value)}
                  aria-label={`Select ${swatch.label} ink`}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    color === swatch.value
                      ? 'border-[#2563EB] scale-110 ring-2 ring-[#2563EB]/30'
                      : 'border-white dark:border-[#334155]'
                  }`}
                  style={{ backgroundColor: swatch.value }}
                />
              ))}
            </div>

            {tab === 'draw' && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="sig-stroke"
                  className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]"
                >
                  Width
                </label>
                <input
                  id="sig-stroke"
                  type="range"
                  min={2}
                  max={7}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="w-20 accent-[#2563EB]"
                />
              </div>
            )}
          </div>

          {tab === 'draw' ? (
            <div className="space-y-2">
              <div className="relative rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={200}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-[160px] touch-none cursor-crosshair block"
                />
                {!hasStroke && (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#94A3B8]">
                    Sign here with your mouse or finger
                  </p>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear pad</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder="Type your full name"
                aria-label="Typed signature name"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              />
              <div className="h-[116px] rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white flex items-center justify-center px-4 overflow-hidden">
                <span
                  className="text-4xl italic font-semibold select-none truncate"
                  style={{ color, fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  {typedName.trim() || 'Your Signature'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-[#475569] dark:text-[#CBD5E1] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E293B] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleInsert}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Insert Signature</span>
          </button>
        </div>
      </div>
    </div>
  );
}
