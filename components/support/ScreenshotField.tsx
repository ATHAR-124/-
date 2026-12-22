"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icons";

const MAX_BYTES = 5 * 1024 * 1024;

export default function ScreenshotField() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const applyFile = (file: File | null | undefined) => {
    setError(null);
    if (!file) {
      setFileName(null);
      setPreview(null);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("الصورة لازم تكون PNG أو JPG أو WebP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("حجم الصورة أكبر من 5 ميجابايت.");
      return;
    }
    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
  };

  const clear = () => {
    if (inputRef.current) inputRef.current.value = "";
    applyFile(null);
  };

  const onDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (!file || !inputRef.current) return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    inputRef.current.files = transfer.files;
    applyFile(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        id="screenshot"
        name="screenshot"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => applyFile(event.target.files?.[0])}
      />

      {preview ? (
        <div className="flex items-center gap-3 rounded-2xl border border-brand-400/25 bg-brand-500/[0.06] p-3">
          <img src={preview} alt="معاينة الصورة" className="h-16 w-16 rounded-xl object-cover ring-1 ring-white/10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-800">{fileName}</p>
            <p className="mt-1 text-xs text-ink-500">الصورة جاهزة للإرسال مع التذكرة.</p>
          </div>
          <button
            type="button"
            onClick={clear}
            className="shrink-0 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-ink-500 transition hover:border-danger/40 hover:text-danger"
          >
            إزالة
          </button>
        </div>
      ) : (
        <label
          htmlFor="screenshot"
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`group flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed p-4 transition ${
            dragging
              ? "border-brand-400/70 bg-brand-500/10"
              : "border-white/15 bg-white/[0.02] hover:border-brand-400/50 hover:bg-brand-500/[0.05]"
          }`}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-400/25 bg-brand-500/10 text-brand-400 transition group-hover:scale-105">
            <Icon name="image" className="h-6 w-6" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink-800">أرفق صورة للمشكلة (اختياري)</span>
            <span className="mt-1 block text-xs leading-6 text-ink-500">
              اضغط لاختيار صورة أو اسحبها هنا — PNG / JPG / WebP حتى 5MB
            </span>
          </span>
        </label>
      )}

      {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}
    </div>
  );
}
