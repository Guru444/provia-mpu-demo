import React, { useRef, useState } from 'react';
import { X, RotateCcw, CheckCircle2, FileSignature } from 'lucide-react';
import { getT } from '../../i18n/translations';
import { Language } from '../../types';

export const SignaturePadModal: React.FC<{
  lang: Language;
  clientName: string;
  onClose: () => void;
  onSign: (dataUrl: string) => void;
}> = ({ lang, clientName, onClose, onSign }) => {
  const t = getT(lang);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setDrawing(true);
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    onSign(canvas.toDataURL('image/png'));
    onClose();
  };

  return (
    <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div className="bg-white rounded-2xl w-full max-w-[340px] p-4 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileSignature className="w-4 h-4 text-[#0F4C81]" />
            <h3 className="text-xs font-bold text-slate-900">{t.mobile.signatureTitle}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-slate-600 mt-2.5 leading-relaxed">
          {t.mobile.signatureSubtitle}
        </p>
        <p className="text-[10px] font-semibold text-slate-400 mt-1">
          {lang === 'de' ? 'Vollmachtgeber:' : 'Vekâlet Veren:'} {clientName}
        </p>

        <div className="mt-3 relative rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden">
          <canvas
            ref={canvasRef}
            width={300}
            height={130}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-[130px] touch-none cursor-crosshair block"
          />
          {!hasStroke && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-slate-400">
              {t.mobile.drawHint}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 mt-3.5">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            {t.mobile.clearSignature}
          </button>
          <button
            type="button"
            disabled={!hasStroke}
            onClick={handleConfirm}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] disabled:bg-slate-300 text-white text-[11px] font-semibold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {t.mobile.confirmSignature}
          </button>
        </div>
      </div>
    </div>
  );
};
