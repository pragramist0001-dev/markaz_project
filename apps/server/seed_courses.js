const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const courses = [
  {
    name: "Full-Stack Dasturlash",
    category: "Dasturlash",
    duration: "8 oy",
    price: "1 200 000",
    iconName: "Monitor",
    color: "#76C043",
    students: "180+",
    description: "Noldan boshlab professional darajagacha o'rganing. Ham frontend, ham backendni egallang.",
    fullDescription: "Ushbu kurs davomida siz eng so'nggi va zamonaviy web texnologiyalarni o'rganasiz. HTML, CSS, JavaScript, React, Node.js va ma'lumotlar bazalari bilan ishlash ko'nikmalariga ega bo'lasiz. Kurs yakunida siz mustaqil ravishda to'liq ishlashga tayyor dasturchi bo'lib yetishasiz.",
    features: JSON.stringify(["Real loyihalar", "Kuchli mentorlar", "Portfolio yaratish", "Ishga joylashishga yordam"]),
    requirements: JSON.stringify(["Shaxsiy noutbuk (i5 va undan yuqori)", "Kuchli ishtiyoq va harakat"]),
    image: null,
    isNewCourse: false,
    isNewGroup: true
  },
  {
    name: "Frontend React/Next.js",
    category: "Dasturlash",
    duration: "5 oy",
    price: "900 000",
    iconName: "Layout",
    color: "#0288D1",
    students: "120+",
    description: "Faqat frontend texnologiyalarni chuqur o'rganishni xohlovchilar uchun maxsus kurs.",
    fullDescription: "React va Next.js ekotizimini to'liq qamrab oluvchi kuchaytirilgan kurs. Veb saytlarning ko'rinishi va interaktivligini yaratish bo'yicha kuchli tajribaga ega bo'lasiz.",
    features: JSON.stringify(["React & Next.js", "Zamonaviy UI/UX", "API integratsiya", "Performance optimizatsiya"]),
    requirements: JSON.stringify(["Shaxsiy noutbuk", "Boshlang'ich mantiqiy fikrlash"]),
    image: null,
    isNewCourse: false,
    isNewGroup: false
  },
  {
    name: "Backend Node.js",
    category: "Dasturlash",
    duration: "5 oy",
    price: "900 000",
    iconName: "Server",
    color: "#2E7D32",
    students: "90+",
    description: "Server va ma'lumotlar bazasi bilan ishlash sirlarini professionallardan o'rganing.",
    fullDescription: "Backend arxitekturasi, xavfsizlik, ma'lumotlar bazalarini loyihalash (PostgreSQL, MongoDB) va murakkab API larni qurishni o'rganasiz.",
    features: JSON.stringify(["Node.js & Express", "Ma'lumotlar bazasi", "Xavfsizlik", "Serverga yuklash (Deploy)"]),
    requirements: JSON.stringify(["Shaxsiy noutbuk", "Matematik fikrlash"]),
    image: null,
    isNewCourse: true,
    isNewGroup: false
  },
  {
    name: "Mobile Flutter",
    category: "Mobil",
    duration: "6 oy",
    price: "1 000 000",
    iconName: "Smartphone",
    color: "#9C27B0",
    students: "150+",
    description: "Bitta kod yozib ham iOS, ham Android ilovalar yaratishni o'rganing.",
    fullDescription: "Google tomonidan yaratilgan Flutter texnologiyasi orqali zamonaviy va tezkor mobil ilovalar yaratishni o'rganing. Dart dasturlash tilidan boshlab murakkab animatsiyalargacha.",
    features: JSON.stringify(["Dart dasturlash tili", "iOS & Android", "Murakkab animatsiyalar", "Play Store & App Store"]),
    requirements: JSON.stringify(["Shaxsiy noutbuk (8GB+ RAM)", "Boshlang'ich kompyuter savodxonligi"]),
    image: null,
    isNewCourse: false,
    isNewGroup: true
  },
  {
    name: "Kompyuter savodxonligi",
    category: "Boshqa",
    duration: "2 oy",
    price: "500 000",
    iconName: "BookOpen",
    color: "#FF6F00",
    students: "200+",
    description: "Zamonaviy texnologiyalardan foydalanish va ofis dasturlarida mukammal ishlashni o'rganing.",
    fullDescription: "Kompyuter bilan ishlashni umuman bilmaydiganlar uchun maxsus kurs. Windows tizimi, MS Office dasturlari (Word, Excel, PowerPoint), internetda xavfsiz ishlash va qidiruv sirlari o'rgatiladi.",
    features: JSON.stringify(["Windows bilan to'liq tanishish", "MS Office dasturlari", "Tez yozish (Touch Typing)", "Internet va Xavfsizlik"]),
    requirements: JSON.stringify(["Hech qanday talab yo'q", "Faqat xohish va qiziqish"]),
    image: null,
    isNewCourse: true,
    isNewGroup: true
  }
];

async function main() {
  console.log('Seeding courses...');
  
  // Clear existing
  await prisma.course.deleteMany({});
  
  // Insert new ones
  for (const c of courses) {
    await prisma.course.create({
      data: c
    });
  }

  console.log('Seeding courses finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
