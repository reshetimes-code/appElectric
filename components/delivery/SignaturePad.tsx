"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { showError, showSuccess } from "@/lib/alert";

const WIDTH = 600;
const HEIGHT = 360;

/** The customer draws a signature with a finger or mouse and confirms receipt. */
export function SignaturePad({ noteId, defaultName }: { noteId: string; defaultName: string }) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The pointer that is signing; a second finger or a resting palm is ignored.
  const drawing = useRef<number | null>(null);
  const [name, setName] = useState(defaultName);
  const [hasInk, setHasInk] = useState(false);
  const [saving, setSaving] = useState(false);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - rect.left) * WIDTH) / rect.width, ((e.clientY - rect.top) * HEIGHT) / rect.height] as const;
  }

  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx || e.button !== 0 || drawing.current !== null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = e.pointerId;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1c1a17";
    ctx.beginPath();
    ctx.moveTo(...point(e));
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawing.current !== e.pointerId) return;
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    ctx.lineTo(...point(e));
    ctx.stroke();
    setHasInk(true);
  }

  function stop(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawing.current === e.pointerId) drawing.current = null;
  }

  function clear() {
    canvasRef.current?.getContext("2d")?.clearRect(0, 0, WIDTH, HEIGHT);
    setHasInk(false);
  }

  async function submit() {
    if (!name.trim()) return void showError("יש למלא את שם החותם");
    if (!hasInk || !canvasRef.current) return void showError("יש לחתום במסגרת");
    setSaving(true);
    try {
      const res = await fetch(`/api/delivery/${noteId}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, image: canvasRef.current.toDataURL("image/png") }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) showError(data.error || "שמירת החתימה נכשלה");
      else showSuccess("החתימה נקלטה, תודה!");
      if (res.ok || res.status === 409) router.refresh();
    } catch {
      showError("אין חיבור לשרת, נסו שוב");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-[var(--radius-card)] border-2 border-brand-600! bg-white p-4 shadow-lg sm:p-5 print:hidden">
      <h2 className="font-heading text-lg font-semibold text-charcoal-900">אישור קבלה וחתימה</h2>
      <label className="text-sm text-charcoal-600">
        שם החותם
        <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full rounded-[var(--radius-control)] border border-sand-300 px-3 text-base" />
      </label>
      <p className="font-heading text-base font-semibold text-charcoal-900">✍️ חתמו כאן:</p>
      <div className="relative rounded-[var(--radius-control)] border-[3px] border-brand-600! bg-white ring-4 ring-brand-600/20">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="אזור חתימה"
          className="block h-auto w-full cursor-crosshair touch-none select-none [-webkit-touch-callout:none]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-dashed border-charcoal-500/50" />
        {!hasInk && (
          <span aria-hidden className="pointer-events-none absolute inset-0 flex select-none items-center justify-center text-lg text-charcoal-500">
            חתמו כאן באצבע או בעכבר
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={submit} disabled={saving}>
          {saving ? "שולח..." : "אישור ושליחת החתימה"}
        </Button>
        <Button type="button" variant="secondary" onClick={clear} disabled={saving}>
          ניקוי
        </Button>
      </div>
    </div>
  );
}
