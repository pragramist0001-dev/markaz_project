const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const results = [
  {
    name: "Malika Tohirova",
    role: "Node.js bitiruvchisi",
    text: "Backend texnologiyalarini o'rganish boshida qiyin tuyulgan edi, lekin IT Centerdagi mentorlar har bir mavzuni amaliyot bilan juda zo'r tushuntirishdi.",
    rating: 5,
    avatar: ""
  },
  {
    name: "Jamshid Qodirov",
    role: "Mobil Dasturchi",
    text: "Flutter orqali birinchi ilovamni chiqardim! Kurs davomida real loyihalar qilganimiz ishga kirishimda asosiy omil bo'ldi.",
    rating: 5,
    avatar: ""
  },
  {
    name: "Baxtiyor O'ktamov",
    role: "Full-Stack bitiruvchisi",
    text: "Markazdagi ta'lim tizimi va mentorlar yordami bilan 6 oyda Full-Stack dasturchi bo'lib yetishdim. Hozirda mahalliy kompaniyalarning birida Junior Developer bo'lib ishlayapman. Kattakon rahmat!",
    rating: 5,
    avatar: ""
  }
];

async function main() {
  console.log('Seeding results (testimonials)...');
  
  // First clear existing
  await prisma.testimonial.deleteMany({});
  
  // Insert new ones
  for (const r of results) {
    await prisma.testimonial.create({
      data: r
    });
  }

  console.log('Seeding results finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
