const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial data...');

  // 1. Mentors
  await prisma.mentor.createMany({
    data: [
      {
        name: "Alisher",
        role: "Mobile Developer",
        tag: "Flutter & Dart",
        experience: "3+ yil",
        students: "120+",
        image: null,
        colorGradient: "from-[#76C043] to-[#4CAF50]",
        fullDesc: "Men Alisher, yosh va tajribali mobile dasturchiman. 3 yildan beri Flutter texnologiyasida yirik ilovalar yarataman.",
        skills: JSON.stringify(["Flutter", "Dart", "Firebase", "REST API", "Git"]),
        courses: JSON.stringify(["Mobile Flutter"]),
        rating: "4.9",
      },
      {
        name: "Sardor",
        role: "Data Scientist",
        tag: "Python & AI",
        experience: "4+ yil",
        students: "90+",
        image: null,
        colorGradient: "from-[#388E3C] to-[#1B5E20]",
        fullDesc: "Data Science va Sun'iy Intelekt sohasida mutaxassis. Python orqali katta ma'lumotlar bilan ishlash va AI modellarini yaratishga ixtisoslashganman.",
        skills: JSON.stringify(["Python", "Machine Learning", "Pandas", "TensorFlow", "SQL"]),
        courses: JSON.stringify(["Python / Data Science"]),
        rating: "5.0",
      }
    ]
  });

  // 2. Courses
  await prisma.course.createMany({
    data: [
      {
        name: "Full-Stack Dasturlash",
        duration: "8 oy",
        price: "1 200 000",
        iconName: "Monitor",
        color: "#76C043",
        students: "180+",
        category: "Dasturlash",
        description: "Noldan boshlab professional darajagacha o'rganing. Real loyihalar ustida ishlash imkoniyati.",
        fullDescription: "Ushbu kurs davomida siz Frontend (React, Next.js) va Backend (Node.js, Express) texnologiyalarini chuqur o'rganasiz. Kurs yakunida siz to'liq ishlaydigan web ilovalar yozish darajasiga chiqasiz.",
        features: JSON.stringify(["Real loyihalar", "Sertifikat", "Mentor qo'llab-quvvatlashi", "Ishga kirishda yordam"]),
        requirements: JSON.stringify(["Noutbuk yoki kompyuter", "Kompyuter savodxonligi", "O'rganishga ishtiyoq"]),
        isNewCourse: false,
        isNewGroup: true
      },
      {
        name: "Frontend React/Next.js",
        duration: "6 oy",
        price: "900 000",
        iconName: "Layout",
        color: "#4CAF50",
        students: "140+",
        category: "Dasturlash",
        description: "Zamonaviy frontend texnologiyalarini o'rganish. Veb-sayt interfeyslarini yaratish.",
        fullDescription: "React va Next.js yordamida zamonaviy, tez va xavfsiz foydalanuvchi interfeyslarini yaratishni o'rganing. HTML, CSS, JavaScript dan boshlab mukammal frontend muhandisi bo'lib yetishasiz.",
        features: JSON.stringify(["Zamonaviy UI", "Tezkor ishlash", "Portfoliyo yig'ish"]),
        requirements: JSON.stringify(["Noutbuk", "Boshlang'ich IT tushunchalari"]),
        isNewCourse: false,
        isNewGroup: false
      }
    ]
  });

  console.log('Seeding finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
