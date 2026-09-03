const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const courses = [
  {
    name: "Ingliz tili (IT uchun)",
    category: "Tillar",
    duration: "4 oy",
    price: "400 000",
    iconName: "Globe",
    color: "#E91E63",
    students: "300+",
    description: "Dasturchilar va IT sohasiga qiziquvchilar uchun maxsus ingliz tili darslari.",
    fullDescription: "Grammatika qoidalari bilan birga, dasturlashga oid terminlar, hujjatlar (documentation) o'qish va xorijiy mijozlar bilan gaplashish ko'nikmalarini rivojlantirasiz.",
    features: JSON.stringify(["Speaking va Listening", "Texnik terminlar", "Erkin muloqot", "Xorijiy mijozlar bilan suhbat"]),
    requirements: JSON.stringify(["Hech qanday maxsus talab yo'q"]),
    image: null,
    isNewCourse: false,
    isNewGroup: true
  },
  {
    name: "Grafik Dizayn",
    category: "Dizayn",
    duration: "5 oy",
    price: "800 000",
    iconName: "Layout",
    color: "#FF6F00",
    students: "150+",
    description: "Photoshop, Illustrator va Figma yordamida zamonaviy va kreativ dizaynlar yaratish.",
    fullDescription: "SMM postlar, logotiplar, qadoq dizaynlari va veb-sayt interfeyslarini (UI/UX) qanday yaratishni noldan boshlab professional darajagacha o'rganasiz.",
    features: JSON.stringify(["Adobe Photoshop", "Adobe Illustrator", "Figma & UI/UX", "Kreativ fikrlash"]),
    requirements: JSON.stringify(["Shaxsiy noutbuk", "Kreativlik"]),
    image: null,
    isNewCourse: false,
    isNewGroup: true
  },
  {
    name: "DevOps Muhandisligi",
    category: "Dasturlash",
    duration: "6 oy",
    price: "1 500 000",
    iconName: "Server",
    color: "#1565C0",
    students: "50+",
    description: "Katta loyihalarni serverlarga avtomatlashtirilgan tarzda yuklash va boshqarish sirlari.",
    fullDescription: "Linux serverlarni boshqarish, Docker va Kubernetes bilan ishlash, CI/CD jarayonlarini qurish orqali haqiqiy Senior darajasidagi ishlarni o'rganasiz.",
    features: JSON.stringify(["Linux & Bash script", "Docker & Kubernetes", "CI/CD Pipeline", "Cloud (AWS, DigitalOcean)"]),
    requirements: JSON.stringify(["Dasturlash bo'yicha bazaviy bilimlar", "Shaxsiy noutbuk (8GB+ RAM)"]),
    image: null,
    isNewCourse: true,
    isNewGroup: false
  }
];

async function main() {
  console.log('Adding new courses...');
  
  for (const c of courses) {
    await prisma.course.create({
      data: c
    });
  }

  console.log('New courses added successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
