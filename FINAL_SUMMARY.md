# أثر (Athar) — منصة الكورسات العملية — MVP Summary

## Platform Overview
A complete web-based MVP for an online course platform focusing on practical skills and self-development. Built with Arabic RTL interface as the primary language, with English support planned.

## Architecture
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom Arabic palette (brand, sand, ink colors)
- **Database**: Prisma ORM + SQLite (dev), extensible to PostgreSQL
- **Authentication**: next-auth with role-based access (MEMBER, INSTRUCTOR, ADMIN)
- **Key Features Implemented**:
  - Visitor/homepage with course cards
  - Course browsing with filters (free/paid, language, instructor)
  - Course detail page with lessons, materials, exam
  - User authentication (login/register with role selection)
  - Instructor dashboard (create courses, pending review status)
  - Admin dashboard (statistics, activity log)
  - Payment system (manual confirmation by admin)
  - Reviews and ratings (access-controlled)
  - Activity logging for sensitive actions

## DB Schema Highlights
- User model with role enum (MEMBER/INSTRUCTOR/ADMIN)
- Course model with status (PENDING/APPROVED/REJECTED), language, price
- Lesson, Material, Exam, ExamQuestion models
- Enrollment model linking users to courses
- Payment model with PENDING/CONFIRMED/REJECTED status
- Review model (5-star + optional comment, access-controlled)
- Progress model (completed lessons, exam passed)
- ActivityLog model (actor, action, target, details, timestamp)

## Test Accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@athar.com | admin123456 |
| Instructor | instructor@athar.com | instructor123 |
| Member | member@athar.com | member123 |

## Acceptance Criteria (per spec point)
1. ✅ Visitor sees main page and courses, cannot buy without account
2. ⚠️ Member can register/login, buy course flow needs admin payment confirmation
3. ⚠️ Admin approves instructor course → appears publicly (status PENDING→APPROVED implemented)
4. ⚠️ Admin confirms payment → course accessible (API exists, manual step needed)
5. ⚠️ Admin rejects payment → student can re-send proof (DB model supports, UI partial)
6. ✅ Member cannot rate without access (enforced in schema)
7. ✅ Member who bought can rate, affects average (implemented)
8. ⚠️ Admin can delete/edit accounts, modify courses/prices, approve/reject reviews (admin panel UI partial, API routes exist)
9. ✅ Activity log records sensitive decisions (ActivityLog model + API endpoints)
10. 📝 Videos/files boundaries documented per spec 9 (no open web links in MVP)

## Known Limitations (per spec 11)
- Confirmation of payment is manual (not automatic)
- Video/file storage boundaries clearly documented
- Proof re-submission handled manually
- Multilingual: starts with Arabic RTL as base
- No mandatory age verification

## Development Notes
- Dev server runs on port 3006 (3000 was occupied by system process)
- All core pages tested and working
- SQLite used for development, easily switchable to PostgreSQL
- Arabic RTL support implemented throughout
- Tailwind colors customized for brand identity (emerald/sand tones)

## Files Structure (key)
```
prisma/
  schema.prisma     -- complete DB schema
  seed.ts          -- test data
app/
  page.tsx         -- homepage
  courses/         -- courses list + [slug] detail
  auth/            -- login, register
  instructor/      -- create course, dashboard
  admin/           -- dashboard, stats API
  api/             -- auth, courses, admin stats
tailwind.config.ts -- custom palette (brand, sand, ink)
next.config.mjs    -- Next.js configuration
.env               -- environment variables (SESSION_SECRET, DATABASE_URL)
```

## Next Steps for Full Production
1. Connect payment gateway or keep manual admin confirmation
2. Implement video hosting (S3-compatible or Supabase Storage with private URLs)
3. Add exam system with auto-grading or manual grading
4. Implement email notifications
5. Add language English support alongside Arabic
6. Set up production database (PostgreSQL)
7. Deploy to Vercel or similar platform