"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getCsrfToken } from "@/lib/client-csrf";

export default function CreateCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    language: "AR",
    coverImage: "",
    lessonTitles: "",
    lessonDurations: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Parse lessons from comma-separated titles and durations
      const lessonTitles = form.lessonTitles.split(",").map((s) => s.trim()).filter(Boolean);
      const lessonDurations = form.lessonDurations.split(",").map((s) => parseInt(s.trim()) || 0).filter((n) => n > 0);

      if (lessonTitles.length !== lessonDurations.length) {
        throw new Error("عدد عناوين الدروس يجب أن يساوي عدد المدد");
      }

      const lessons = lessonTitles.map((title, i) => ({
        title,
        duration: lessonDurations[i],
        order: i + 1,
      }));

      const csrfToken = await getCsrfToken();
      const response = await fetch("/api/courses/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          price: parseInt(form.price) || 0,
          isFree: form.price === "",
          language: form.language,
          coverImage: form.coverImage || undefined,
          lessons,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "حدث خطأ");
      }

      const course = await response.json();
      router.push(`/instructor/courses/${course.id}`);
    } catch (err: any) {
      setError(err.message || "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/instructor" className="inline-block text-brand-600 hover:text-brand-700 mb-6">
          ← رجوع للوحة المدرب
        </Link>

        <h1 className="text-3xl font-bold text-ink-900 mb-6">إنشاء كورس جديد</h1>

        {error && (
          <div className="bg-danger/10 text-danger rounded-lg p-3 mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-card p-6 space-y-6">
          {/* Basic info */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-ink-900">المعلومات الأساسية</h2>

            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">عنوان الكورس *</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="عنوان الكورس"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">الوصف *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="وصف الكورس"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">السعر (جنيه)</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min={0}
                  className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="0 للمجاني"
                />
                <p className="text-xs text-ink-400 mt-1">اتركه فارغاً للكورس المجاني</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">اللغة</label>
                <select
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                  <option value="AR">عربي</option>
                  <option value="EN">English</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">رابط الغلاف</label>
                <input
                  type="url"
                  name="coverImage"
                  value={form.coverImage}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>

          {/* Lessons */}
          <div className="space-y-4 pt-6 border-t border-white/10">
            <h2 className="text-xl font-semibold text-ink-900">الدروس</h2>

            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">
                عناوين الدروس (افصل بفواصل)
              </label>
              <textarea
                name="lessonTitles"
                value={form.lessonTitles}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="درس 1,درس 2,درس 3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">
                مدد الدروس بالدقائق (افصل بفواصل)
              </label>
              <textarea
                name="lessonDurations"
                value={form.lessonDurations}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="10,15,20"
              />
              <p className="text-xs text-ink-400 mt-1">عدد المدد يجب أن يساوي عدد العناوين</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "جاري إنشاء الكورس..." : "إنشاء الكورس"}
          </button>
        </form>
      </div>
    </main>
  );
}
