export interface LessonLike {
  id: string;
  order: number;
}

export interface CourseProgress {
  completed: number;
  total: number;
  percent: number;
  isComplete: boolean;
}

/**
 * Counts unique completed lessons, ignoring duplicates and ids that no longer
 * belong to the course, and never reporting more than the course contains.
 */
export function calculateProgress(
  totalLessons: number,
  completedLessonIds: readonly string[],
): CourseProgress {
  const total = Math.max(0, Math.floor(totalLessons));
  const completed = Math.min(total, new Set(completedLessonIds).size);
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    completed,
    total,
    percent,
    isComplete: total > 0 && completed >= total,
  };
}

export function sortLessons<T extends LessonLike>(lessons: readonly T[]): T[] {
  return [...lessons].sort((a, b) => a.order - b.order);
}

/** First lesson the learner has not finished, or null when the course is done. */
export function getNextLesson<T extends LessonLike>(
  lessons: readonly T[],
  completedLessonIds: readonly string[],
): T | null {
  const completed = new Set(completedLessonIds);
  return sortLessons(lessons).find((lesson) => !completed.has(lesson.id)) ?? null;
}

/**
 * Lesson to open first: a valid explicit request, otherwise the next
 * incomplete lesson, otherwise the first lesson so finished courses stay usable.
 */
export function pickInitialLesson<T extends LessonLike>(
  lessons: readonly T[],
  completedLessonIds: readonly string[],
  requestedLessonId?: string | null,
): T | null {
  const sorted = sortLessons(lessons);
  if (requestedLessonId) {
    const requested = sorted.find((lesson) => lesson.id === requestedLessonId);
    if (requested) return requested;
  }

  return getNextLesson(sorted, completedLessonIds) ?? sorted[0] ?? null;
}

/** Mark a video complete once the learner has watched at least 90%. */
export function shouldAutoComplete(currentTime: number, duration: number): boolean {
  if (!Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) {
    return false;
  }
  return currentTime >= duration * 0.9;
}

export type CourseRole = "MEMBER" | "INSTRUCTOR" | "ADMIN" | "SUPER_ADMIN";

export interface CourseAccessInput {
  role: CourseRole;
  userId: string;
  instructorId: string;
  accessGranted: boolean;
}

/** Admins, the owning instructor, or an enrolled learner with access. */
export function canAccessCourseContent({
  role,
  userId,
  instructorId,
  accessGranted,
}: CourseAccessInput): boolean {
  if (role === "ADMIN" || role === "SUPER_ADMIN") return true;
  if (role === "INSTRUCTOR" && userId === instructorId) return true;
  return accessGranted;
}
