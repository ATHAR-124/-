"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  calculateProgress,
  pickInitialLesson,
  shouldAutoComplete,
} from "@/lib/learning-progress";
import { completeLesson } from "./actions";

export interface PlayerLesson {
  id: string;
  title: string;
  order: number;
  duration: number;
  videoUrl: string | null;
}

export default function LessonPlayer({
  courseSlug,
  lessons,
  completedLessonIds,
  canTrackProgress,
}: {
  courseSlug: string;
  lessons: PlayerLesson[];
  completedLessonIds: string[];
  canTrackProgress: boolean;
}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const autoCompletedFor = useRef<string | null>(null);
  const [completed, setCompleted] = useState(() => new Set(completedLessonIds));
  const [activeId, setActiveId] = useState(
    () => pickInitialLesson(lessons, completedLessonIds)?.id ?? null,
  );
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const active = useMemo(
    () => lessons.find((lesson) => lesson.id === activeId) ?? lessons[0] ?? null,
    [activeId, lessons],
  );
  const progress = calculateProgress(lessons.length, [...completed]);

  async function markComplete(lessonId: string) {
    if (completed.has(lessonId) || pending) return;
    if (!canTrackProgress) {
      setMessage("التقدّم متاح للطلاب المسجلين فقط.");
      return;
    }

    setPending(true);
    setMessage(null);
    const result = await completeLesson(courseSlug, lessonId);
    setPending(false);

    if (!result.ok) {
      setMessage(result.error ?? "تعذر حفظ التقدّم.");
      return;
    }

    setCompleted((current) => new Set(current).add(lessonId));
    setMessage("تم إكمال الدرس ✓");
    router.refresh();
  }

  function openLesson(lessonId: string) {
    setActiveId(lessonId);
    autoCompletedFor.current = null;
    setMessage(null);
  }

  if (!active) {
    return (
      <section className="rounded-xl border border-white/10 bg-white p-6 shadow-card">
        <p className="text-ink-500">لا توجد دروس بعد.</p>
      </section>
    );
  }

  const activeCompleted = completed.has(active.id);

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-white shadow-card">
      <div className="border-b border-white/10 p-5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold text-ink-800">تقدّمك في الكورس</span>
          <span className="text-brand-400">
            {progress.completed} من {progress.total} · {progress.percent}%
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-l from-brand-500 to-brand-300 transition-[width] duration-500"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.55fr_1fr]">
        <div className="min-w-0 p-5">
          <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-black/60">
            {active.videoUrl ? (
              <video
                key={active.id}
                ref={videoRef}
                src={active.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full"
                onTimeUpdate={(event) => {
                  const video = event.currentTarget;
                  if (
                    autoCompletedFor.current !== active.id &&
                    shouldAutoComplete(video.currentTime, video.duration)
                  ) {
                    autoCompletedFor.current = active.id;
                    void markComplete(active.id);
                  }
                }}
                onEnded={() => void markComplete(active.id)}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-ink-400">
                <span className="text-3xl">▶</span>
                الفيديو غير متاح لهذا الدرس بعد
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink-900">{active.title}</h2>
              <p className="mt-1 text-xs text-ink-500">{active.duration} دقيقة</p>
            </div>
            <button
              type="button"
              onClick={() => void markComplete(active.id)}
              disabled={activeCompleted || pending || !canTrackProgress}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeCompleted
                  ? "cursor-default bg-success/15 text-success"
                  : "bg-brand-500 text-[#0b0d10] hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
              }`}
            >
              {activeCompleted ? "مكتمل ✓" : pending ? "جارٍ الحفظ..." : "علّم كمكتمل"}
            </button>
          </div>

          {message && (
            <p className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-ink-500">
              {message}
            </p>
          )}
        </div>

        <ol className="border-t border-white/10 bg-white/[0.02] p-3 lg:border-r lg:border-t-0">
          {lessons.map((lesson, index) => {
            const isActive = lesson.id === active.id;
            const isDone = completed.has(lesson.id);
            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  onClick={() => openLesson(lesson.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-right text-sm transition ${
                    isActive
                      ? "bg-brand-500/15 text-ink-900 ring-1 ring-brand-400/25"
                      : "text-ink-500 hover:bg-white/[0.04] hover:text-ink-800"
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      isDone
                        ? "bg-success/15 text-success"
                        : isActive
                          ? "bg-brand-500 text-[#0b0d10]"
                          : "bg-white/[0.06] text-ink-400"
                    }`}
                  >
                    {isDone ? "✓" : index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                  <span className="shrink-0 text-[11px] text-ink-400">{lesson.duration}د</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
