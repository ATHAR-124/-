import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Short public sample clips so the demo player actually plays.
const demoVideos = [
  "https://media.w3.org/2010/05/sintel/trailer.mp4",
  "https://www.w3schools.com/html/mov_bbb.mp4",
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
];

async function main() {
  console.log("🌱 Seeding أثر platform...");

  // Hash passwords for public demo accounts only.
  // Portal admins are created exclusively by the super admin (npm run admin:bootstrap).
  const hashedInstructor = await bcrypt.hash("instructor123", 12);
  const hashedMember = await bcrypt.hash("member123", 12);

  // Create instructor
  const instructor = await prisma.user.upsert({
    where: { email: "instructor@athar.com" },
    update: {},
    create: {
      email: "instructor@athar.com",
      password: hashedInstructor,
      name: "نهاد خالد",
      role: "INSTRUCTOR",
    },
  });

  // Create member
  const member = await prisma.user.upsert({
    where: { email: "member@athar.com" },
    update: {},
    create: {
      email: "member@athar.com",
      password: hashedMember,
      name: "منتج مجهول",
      role: "MEMBER",
    },
  });

  console.log("✅ Users created");

  // Create a course (approved, free)
  const freeCourse = await prisma.course.upsert({
    where: { slug: "manara-development" },
    update: {},
    create: {
      title: "تطوير الذات في 30 يوم",
      slug: "manara-development",
      description: "كورس شامل لتطوير الذات وتحسين المهارات العملية اليومية. يتضمن 10 دروس فيديو، مواد تعليمية PDF، وامتحان نهائي لتقييم مستواك.",
      coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=500",
      price: 0,
      isFree: true,
      language: "AR",
      status: "APPROVED",
      instructorId: instructor.id,
    },
  });

  // Create lessons for free course
  const lessons = [
    { title: "مقدمة وتقديم", order: 1, duration: 10 },
    { title: "فهم التغيير الشخصي", order: 2, duration: 15 },
    { title: "تحديد الأهداف والقيم", order: 3, duration: 20 },
    { title: "إدارة الوقت والطاقة", order: 4, duration: 18 },
    { title: "مهارات التواصل", order: 5, duration: 22 },
  ];

  for (const lesson of lessons) {
    await prisma.lesson.create({
      data: {
        ...lesson,
        courseId: freeCourse.id,
        videoUrl: demoVideos[(lesson.order - 1) % demoVideos.length],
      },
    });
  }

  // Create material for free course
  await prisma.material.create({
    data: {
      filename: "دليل-تطوير-الذات.pdf",
      url: "https://storage.example.com/courses/manara-development/guide.pdf",
      courseId: freeCourse.id,
    },
  });

  // Create exam for free course (only if not exists - Exam has unique constraint on courseId)
  const existingFreeExam = await prisma.exam.findFirst({
    where: { courseId: freeCourse.id },
  });

  const freeExam = existingFreeExam || (await prisma.exam.create({
    data: {
      title: "اختبار تطوير الذات",
      courseId: freeCourse.id,
    },
  }));

  const questions = [
    {
      text: "ما هي أول خطوة لتحديد هدف واضح؟",
      options: JSON.stringify([
        { label: "تحديد الهدف", value: "a" },
        { label: "اختيار التخصص", value: "b" },
        { label: "تكلفة الهدف", value: "c" },
      ]),
      answer: "a",
    },
    {
      text: "كيف تُقاس فعالية الأهداف؟",
      options: JSON.stringify([
        { label: "بالزمن فقط", value: "a" },
        { label: "بالنتيجة والتقدم", value: "b" },
        { label: "بالرقم فقط", value: "c" },
      ]),
      answer: "b",
    },
  ];

  for (const q of questions) {
    await prisma.examQuestion.create({
      data: { ...q, examId: freeExam.id },
    });
  }

  console.log("✅ Free course created with exam");

  // Create a paid pending course (from instructor)
  const pendingCourse = await prisma.course.upsert({
    where: { slug: "effective-communication" },
    update: {},
    create: {
      title: "فن التواصل الفعال في العمل",
      slug: "effective-communication",
      description: "كورس متقدم للتواصل المهني. 12 درس فيديو، 8 مواد PDF، وامتحان تقييمي. مناسب للموظفين والمديرين.",
      coverImage: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=500",
      price: 300000, // 3000 EGP
      isFree: false,
      language: "AR",
      status: "PENDING",
      instructorId: instructor.id,
    },
  });

  // Create lessons for pending course
  const pendingLessons = [
    { title: "أساسيات التواصل", order: 1, duration: 15 },
    { title: "الاستماع النشط", order: 2, duration: 20 },
    { title: "التواصل الكتابي", order: 3, duration: 18 },
    { title: "إدارة النقاش الصعب", order: 4, duration: 25 },
  ];

  for (const lesson of pendingLessons) {
    await prisma.lesson.create({
      data: {
        ...lesson,
        courseId: pendingCourse.id,
        videoUrl: demoVideos[(lesson.order - 1) % demoVideos.length],
      },
    });
  }

  // Create material for pending course
  await prisma.material.create({
    data: {
      filename: "قوالب-التواصل-المعاملات.pdf",
      url: "https://storage.example.com/courses/effective-communication/templates.pdf",
      courseId: pendingCourse.id,
    },
  });

  // Create exam for pending course (Exam has unique constraint on courseId)
  const existingPendingExam = await prisma.exam.findFirst({
    where: { courseId: pendingCourse.id },
  });

  const pendingExamResult = existingPendingExam || (await prisma.exam.create({
    data: {
      title: "اختبار التواصل الفعال",
      courseId: pendingCourse.id,
    },
  }));

  const pendingQuestions = [
    {
      text: "ما هو أهم مهارة في الاستماع النشط؟",
      options: JSON.stringify([
        { label: "التحذير", value: "a" },
        { label: "إعادة صياغة الفكرة", value: "b" },
        { label: "الخلاف", value: "c" },
      ]),
      answer: "b",
    },
  ];

  for (const q of pendingQuestions) {
    await prisma.examQuestion.create({
      data: { ...q, examId: pendingExamResult.id },
    });
  }

  console.log("✅ Pending course created");

  // Create enrollment for member (free course - access granted)
  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: member.id,
        courseId: freeCourse.id,
      },
    },
    update: {},
    create: {
      userId: member.id,
      courseId: freeCourse.id,
      purchased: true,
      accessGranted: true,
    },
  });

  // Create payment for the enrollment (confirmed)
  await prisma.payment.create({
    data: {
      enrollmentId: enrollment.id,
      amount: 0,
      proof: "",
      status: "CONFIRMED",
    },
  });

  console.log("✅ Enrollment created");

  // Create review for member on free course
  await prisma.review.upsert({
    where: {
      userId_courseId: {
        userId: member.id,
        courseId: freeCourse.id,
      },
    },
    update: {},
    create: {
      userId: member.id,
      courseId: freeCourse.id,
      rating: 5,
      comment: "كورس ممتاز ومفيد جدًا! شكرًا للمؤلف.",
    },
  });

  console.log("✅ Review created");

  // Create enrollment for member on pending course (with rejected payment) - use upsert to avoid unique constraint
  const memberEnrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: member.id,
        courseId: pendingCourse.id,
      },
    },
    update: {},
    create: {
      userId: member.id,
      courseId: pendingCourse.id,
      purchased: true,
      accessGranted: false, // NOT granted yet
    },
  });

  // Create rejected payment
  await prisma.payment.create({
    data: {
      enrollmentId: memberEnrollment.id,
      amount: 300000,
      proof: "https://storage.example.com/proofs/rejected-payment.jpg",
      status: "REJECTED",
    },
  });

  console.log("✅ Member enrollment with rejected payment created");

  console.log("\n🎉 Seed complete!");
  console.log("\n📋 Test accounts:");
  console.log("  Instructor: instructor@athar.com / instructor123");
  console.log("  Member:   member@athar.com / member123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });