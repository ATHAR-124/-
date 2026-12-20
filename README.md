# أثر | Athar

منصة كورسات مسجّلة بالعربية (RTL) لمهارات الحياة اليومية وتطوير الذات، بواجهة داكنة وهوية ذهبية، وبوابة إدارة محمية.

## المزايا الرئيسية

- تصحيح وتشغيل كورسات مسجّلة ودروس ومواد تعليمية.
- تسجيل أعضاء، ملفات تعريفية، تقييمات، وتقدّم في الدروس.
- دفع يدوي عبر إثبات التحويل، مع مراجعة من الإدارة.
- بوابة «الإدارة» منفصلة: `/admin/login` فقط هي الصفحة العامة.
- أدوار: عضو، مدرب، مدير، ومدير أعلى واحد فقط.
- إنشاء المديرين وإيقافهم وإعادة تعيين كلمات مرورهم من بوابة الإدارة.

## التقنيات

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 3.4
- Prisma 6 + SQLite
- NextAuth v4 (Credentials / JWT) + bcryptjs
- Three.js لمشهد الهيرو التفاعلي

## التشغيل المحلي

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run admin:bootstrap
npm run dev
```

ثم افتح `http://localhost:3000`.

> على Windows/PowerShell إذا كانت `npm.ps1` محجوبة، استخدم `node node_modules/next/dist/bin/next dev` بدلًا من `npm run dev`.

## متغيرات البيئة

انسخ `.env.example` إلى `.env` واملأ القيم:

| المتغير | الوصف |
| --- | --- |
| `SESSION_SECRET` | سر توقيع الجلسة (عشوائي وطويل في الإنتاج) |
| `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` | تُستخدم فقط مع `npm run admin:bootstrap` |
| `NEXT_PUBLIC_APP_URL` / `NEXTAUTH_URL` | عنوان التطبيق |
| `TRUST_PROXY` | اجعلها `true` فقط خلف بروكسي موثوق |
| `VIDEO_MAX_MB` / `MATERIAL_MAX_MB` / `COVER_MAX_MB` | حدود الملفات |
| `DEMO_PASSWORD_RESET` | رابط استعادة كلمة المرور التجريبي |

## حساب المدير الأعلى

- يُنشأ فقط عبر `npm run admin:bootstrap` اعتمادًا على متغيرات البيئة.
- لا يمكن إنشاؤه أو ترقيته من الواجهة أو الـ API.
- قاعدة البيانات تمنع وجود أكثر من `SUPER_ADMIN` واحد عبر فهرس فريد.
- كلمة المرور لا تُحفظ في الكود ولا تُرفع إلى Git.

## السكربتات

| الأمر | الوظيفة |
| --- | --- |
| `npm run dev` | تشغيل التطبيق للتطوير |
| `npm run build` | توليد Prisma ثم بناء Next.js |
| `npm run start` | تشغيل نسخة الإنتاج |
| `npm run db:push` | مزامنة قاعدة البيانات + تطبيق قيد المدير الأعلى |
| `npm run db:guard` | تطبيق قيد المدير الأعلى فقط |
| `npm run db:seed` | بيانات تجريبية |
| `npm run admin:bootstrap` | إنشاء/تحديث المدير الأعلى |
| `npm run db:reset` | إعادة ضبط القاعدة والبيانات |

## ملاحظات الأمان

- تشفير كلمات المرور بـ bcrypt.
- كوكيز جلسة `httpOnly` و`sameSite` و`secure` في الإنتاج.
- CSRF على العمليات التي تغيّر البيانات.
- تقييد محاولات الدخول وإبطال الجلسات عند تغيير كلمة المرور أو إيقاف الحساب.
- الملفات الحساسة مثل `.env` وقاعدة البيانات المحلية مستثناة من Git.

## الروابط

- المنصة: `/`
- بوابة الإدارة: `/admin/login`
- GitHub: https://github.com/ATHAR-124
