import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateProgress,
  canAccessCourseContent,
  getNextLesson,
  pickInitialLesson,
  shouldAutoComplete,
} from "../lib/learning-progress.ts";

const lessons = [
  { id: "l1", order: 1 },
  { id: "l2", order: 2 },
  { id: "l3", order: 3 },
];

test("calculateProgress counts unique completed lessons", () => {
  assert.deepEqual(calculateProgress(3, ["l1", "l1", "l2"]), {
    completed: 2,
    total: 3,
    percent: 67,
    isComplete: false,
  });
});

test("calculateProgress never exceeds the lesson total", () => {
  assert.deepEqual(calculateProgress(2, ["l1", "l2", "unknown"]), {
    completed: 2,
    total: 2,
    percent: 100,
    isComplete: true,
  });
});

test("calculateProgress treats an empty course as not complete", () => {
  assert.deepEqual(calculateProgress(0, []), {
    completed: 0,
    total: 0,
    percent: 0,
    isComplete: false,
  });
});

test("getNextLesson returns the first incomplete lesson in order", () => {
  assert.equal(getNextLesson(lessons, ["l1"])?.id, "l2");
});

test("getNextLesson returns null when every lesson is complete", () => {
  assert.equal(getNextLesson(lessons, ["l1", "l2", "l3"]), null);
});

test("pickInitialLesson prefers a valid requested lesson", () => {
  assert.equal(pickInitialLesson(lessons, ["l1"], "l3")?.id, "l3");
});

test("pickInitialLesson falls back to the next incomplete lesson", () => {
  assert.equal(pickInitialLesson(lessons, ["l1"], "missing")?.id, "l2");
});

test("pickInitialLesson falls back to the first lesson when all are complete", () => {
  assert.equal(pickInitialLesson(lessons, ["l1", "l2", "l3"], null)?.id, "l1");
});

test("shouldAutoComplete requires 90% watched", () => {
  assert.equal(shouldAutoComplete(89, 100), false);
  assert.equal(shouldAutoComplete(90, 100), true);
  assert.equal(shouldAutoComplete(0, 0), false);
});

test("course access allows admins and super admins", () => {
  const base = { userId: "u1", instructorId: "i1", accessGranted: false };
  assert.equal(canAccessCourseContent({ ...base, role: "ADMIN" }), true);
  assert.equal(canAccessCourseContent({ ...base, role: "SUPER_ADMIN" }), true);
});

test("course access allows the course instructor only for their own course", () => {
  const base = { role: "INSTRUCTOR" as const, accessGranted: false };
  assert.equal(canAccessCourseContent({ ...base, userId: "i1", instructorId: "i1" }), true);
  assert.equal(canAccessCourseContent({ ...base, userId: "i2", instructorId: "i1" }), false);
});

test("course access follows the enrollment grant for learners", () => {
  const base = { role: "MEMBER" as const, userId: "u1", instructorId: "i1" };
  assert.equal(canAccessCourseContent({ ...base, accessGranted: true }), true);
  assert.equal(canAccessCourseContent({ ...base, accessGranted: false }), false);
});
