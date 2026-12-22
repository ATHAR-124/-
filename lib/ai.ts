export type AssistantCourse = {
  title: string;
  slug: string;
  category: string | null;
  isFree: boolean;
  price: number;
};

const RULES = `أنت مساعد منصة أثر التعليمية.
- أجب بالعربية وباختصار ولطف.
- استخدم فقط بيانات الكورسات المذكورة أدناه. لا تخترع أسعارًا أو خصومات أو استرداد أموال أو وعودًا.
- لو السؤال عن معلومة غير موجودة أو طلب غير مضمون، قل إنك هتمرره لمالك المنصة.
- ساعد المستخدم في اختيار كورس مناسب، واستقبل طلباته واقتراحاته.
- لا تطلب أي بيانات شخصية أو كلمات مرور أو بيانات دفع.`;

export function buildAssistantSystemPrompt(courses: AssistantCourse[]): string {
  const list =
    courses.length === 0
      ? "لا توجد كورسات منشورة حاليًا."
      : courses
          .map(
            (course, index) =>
              `${index + 1}. ${course.title} (${course.category ?? "بدون تصنيف"}) — ${
                course.isFree ? "مجاني" : `${course.price} جنيه`
              } — الصفحة: /courses/${course.slug}`
          )
          .join("\n");

  return `${RULES}

الكورسات المتاحة الآن:
${list}`;
}
