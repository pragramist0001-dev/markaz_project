import bcrypt from 'bcrypt';
import prisma from './db';

/**
 * Idempotently seeds baseline dynamic records on a brand-new empty database
 * so fresh server deployments have working Courses, Mentors, Blog, Settings, and Study Jobs immediately.
 */
export async function seedInitialData(): Promise<void> {
  if ((await prisma.course.count()) === 0) {
    await prisma.course.createMany({
      data: [
        {
          name: 'Full-Stack Dasturlaş',
          category: 'Dasturlaş',
          format: 'Offline / Online',
          duration: '8 oy',
          price: '1 200 000',
          iconName: 'Monitor',
          color: '#009B96',
          students: '180+',
          description: 'Frontend va Backend texnologiyalarini noldan amaliy loyihalargaça örganing.',
          fullDescription: 'React, Next.js, Node.js, Express va SQL/NoSQL maʼlumotlar bazalari asosida töliq web-ilovalarni yaratiş.',
          features: JSON.stringify(['Real amaliy loyihalar', 'Sertifikat', 'Portfolio yaratiş', 'Işga tayyorlaş']),
          requirements: JSON.stringify(['Kompyuter', 'Iştiyoq va intizom']),
          isNewCourse: true,
          isNewGroup: true,
        },
        {
          name: 'Frontend React/Next.js',
          category: 'Dasturlaş',
          format: 'Offline / Online',
          duration: '5 oy',
          price: '900 000',
          iconName: 'Layout',
          color: '#0F52BA',
          students: '140+',
          description: 'Zamonaviy veb-interfeyslar, TypeScript va SPA ilovalar yaratiş.',
          fullDescription: 'HTML, CSS, Tailwind CSS, JavaScript, TypeScript, React va Next.js texnologiyalarini çuqur örganiş.',
          features: JSON.stringify(['Amaliy loyihalar', 'Figma dan kodga', 'Sertifikat']),
          requirements: JSON.stringify(['Boshlanğiç kompyuter savodxonligi']),
          isNewGroup: true,
        },
        {
          name: 'Backend Node.js',
          category: 'Dasturlaş',
          format: 'Offline / Online',
          duration: '5 oy',
          price: '900 000',
          iconName: 'Server',
          color: '#082567',
          students: '120+',
          description: 'Server arxitekturasi, REST API va maʼlumotlar bazalari bilan işlaş.',
          fullDescription: 'Node.js, TypeScript, Express, PostgreSQL, Prisma ORM va xavfsiz API yaratiş.',
          features: JSON.stringify(['REST API arxitekturasi', 'Xavfsizlik asoslari', 'Deploy amaliyoti']),
          requirements: JSON.stringify(['Mantiqiy fikrlaş']),
        },
        {
          name: 'Mobile Flutter',
          category: 'Mobil',
          format: 'Offline / Online',
          duration: '6 oy',
          price: '1 000 000',
          iconName: 'Smartphone',
          color: '#00B8AD',
          students: '90+',
          description: 'iOS va Android uçun bitta kod bazasida mobil ilovalar yaratiş.',
          fullDescription: 'Dart dasturlaş tili va Flutter freymvorki yordamida zamonaviy mobil ilovalar.',
          features: JSON.stringify(['iOS va Android', 'Firebase / REST API', 'Play Market ga çiqariş']),
          requirements: JSON.stringify(['Noutbuk']),
        },
      ],
    });
  }

  if ((await prisma.mentor.count()) === 0) {
    await prisma.mentor.createMany({
      data: [
        {
          name: 'Azizbek Jörayev',
          role: 'Full-Stack & DevOps',
          tag: 'Next.js · Node.js',
          experience: '5+ yil',
          students: '200+',
          colorGradient: 'from-[#009B96] to-[#0F52BA]',
          fullDesc: 'Real tijoriy loyihalarda tajribaga ega Senior Full-Stack dasturçi va mentor.',
          skills: JSON.stringify(['TypeScript', 'React', 'Next.js', 'Node.js', 'Docker']),
          courses: JSON.stringify(['Full-Stack Dasturlaş', 'Backend Node.js']),
          rating: '5.0',
        },
        {
          name: 'Alişer',
          role: 'Mobile Developer',
          tag: 'Flutter & Dart',
          experience: '3+ yil',
          students: '120+',
          colorGradient: 'from-[#0F52BA] to-[#082567]',
          fullDesc: 'Mobil ilovalar yaratiş böyiça amaliyotçi mutaxassis.',
          skills: JSON.stringify(['Flutter', 'Dart', 'Firebase', 'REST API']),
          courses: JSON.stringify(['Mobile Flutter']),
          rating: '4.9',
        },
        {
          name: 'Sardor',
          role: 'Data Scientist',
          tag: 'Python & AI',
          experience: '4+ yil',
          students: '90+',
          colorGradient: 'from-[#00B8AD] to-[#0F52BA]',
          fullDesc: 'Python va sunʼiy intellekt yönalişlari böyiça tajribali mentor.',
          skills: JSON.stringify(['Python', 'Django', 'Machine Learning', 'SQL']),
          courses: JSON.stringify(['Full-Stack Dasturlaş']),
          rating: '5.0',
        },
      ],
    });
  }

  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          name: 'Malika Tohirova',
          role: 'Node.js bitiruvçisi',
          text: 'Backend texnologiyalarini örganiş boşida qiyin tuyulgan edi, lekin IT Centerdagi mentorlar har bir mavzuni amaliyot bilan juda zör tuşuntirişdi.',
          rating: 5,
        },
        {
          name: 'Jamşid Qodirov',
          role: 'Mobil Dasturçi',
          text: 'Flutter orqali birinçi ilovamni çiqardim! Kurs davomida real loyihalar qilganimiz işga kirişimda asosiy omil böldi.',
          rating: 5,
        },
        {
          name: 'Baxtiyor Öktamov',
          role: 'Full-Stack bitiruvçisi',
          text: 'Markazdagi taʼlim tizimi va mentorlar yordami bilan 6 oyda Full-Stack dasturçi bölib yetişdim.',
          rating: 5,
        },
      ],
    });
  }

  if ((await prisma.blogPost.count()) === 0) {
    await prisma.blogPost.createMany({
      data: [
        {
          title: 'IT Center Surxondaryoda navbatdagi Hackathon va Demo Day bölib ötdi',
          slug: 'it-center-hackathon-demo-day',
          excerpt: 'Öquvçilarimiz öz startap va veb-loyihalarini hakamlar hayʼati oldida taqdim etişdi.',
          content: 'IT Center Surxondaryo markazida navbatdagi Demo Day muvaffaqiyatli yakunlandi. Bitiruvçilar real biznes muammolarini hal qiluvçi loyihalarni namoyiş etişdi.',
          category: 'Tadbirlar',
          image: '/hero1.jpg',
          author: 'IT Center Jamoasi',
          readTime: '4 daqiqa',
          isFeatured: true,
          isPublished: true,
        },
        {
          title: 'Offline va Online guruhlarimizga yangi qabul boşlandi',
          slug: 'yangi-qabul-boshlandi',
          excerpt: 'Dasturlaş, mobil ilovalar va dizayn kurslariga röyxatdan ötiş oçiq.',
          content: 'Siz öz şahringizda markazda yoki istalgan joydan online tarzda zamonaviy IT kasblarini örganişingiz mumkin.',
          category: 'Yangiliklar',
          image: '/hero2.jpg',
          author: 'IT Center Jamoasi',
          readTime: '3 daqiqa',
          isPublished: true,
        },
      ],
    });
  }

  const socialDefaults = [
    { key: 'social_instagram', value: 'https://www.instagram.com/ict.uzbekistan/' },
    { key: 'social_youtube', value: 'https://youtube.com/@ictuzbekistan?si=5i_D-AC_Ws99hlNo' },
  ];
  for (const s of socialDefaults) {
    const existing = await prisma.siteSettings.findUnique({ where: { key: s.key } });
    if (!existing) {
      await prisma.siteSettings.create({ data: s });
    }
  }

  if ((await prisma.jobVacancy.count()) === 0 && (await prisma.portalUser.count()) === 0) {
    const demoPass = await bcrypt.hash('DemoPass123!', 10);
    const employer = await prisma.portalUser.create({
      data: {
        email: 'hr@surxonsoft.uz',
        password: demoPass,
        role: 'employer',
        fullName: 'SurxonSoft HR',
        phone: '+998 93 117 58 47',
        employerProfile: {
          create: {
            companyName: 'SurxonSoft Solutions',
            industry: 'IT & Web Development',
            companySize: '20-50 xodim',
            city: 'Termiz',
            telegram: '@it_park_surxondaryo',
            description: 'Zamonaviy web va mobil yechimlar işlab çiquvçi mahalliy IT kompaniya.',
            isVerified: true,
          },
        },
      },
      include: { employerProfile: true },
    });

    if (employer.employerProfile) {
      await prisma.jobVacancy.createMany({
        data: [
          {
            employerId: employer.employerProfile.id,
            title: 'Junior Frontend Developer (React / Next.js)',
            category: 'Frontend',
            level: 'Junior',
            workFormat: 'Offline',
            city: 'Termiz',
            salary: '4 500 000 - 7 000 000 söm',
            description: 'React va Next.js loyihalarida zamonaviy interfeyslar yaratiş.',
            requirements: JSON.stringify(['React / Next.js', 'Tailwind CSS', 'TypeScript asoslari']),
            benefits: JSON.stringify(['Qulay ofis', 'Senior mentor kömagi', 'Ösiş imkoniyati']),
            isActive: true,
          },
          {
            employerId: employer.employerProfile.id,
            title: 'Backend Node.js Developer',
            category: 'Backend',
            level: 'Middle',
            workFormat: 'Online',
            city: 'Termiz',
            salary: '800$ - 1 400$',
            description: 'Express/Prisma asosida tezkor va xavfsiz API xizmatlarini yaratiş.',
            requirements: JSON.stringify(['Node.js & TypeScript', 'SQL / Prisma', 'REST API']),
            benefits: JSON.stringify(['Masofaviy iş', 'Moslaşuvçan grafik']),
            isActive: true,
          },
        ],
      });
    }

    await prisma.portalUser.create({
      data: {
        email: 'jasurbek@itcenter.uz',
        password: demoPass,
        role: 'developer',
        fullName: 'Jasurbek Tursunov',
        phone: '+998 90 123 45 67',
        developerProfile: {
          create: {
            title: 'Full-Stack Developer (Next.js & Node.js)',
            level: 'Junior',
            format: 'Offline / Online',
            city: 'Termiz',
            expectedSalary: '6 000 000 söm',
            isGraduate: true,
            graduateCourse: 'Full-Stack Dasturlaş',
            bio: 'IT Center Surxondaryo bitiruvçisi. React, Next.js va Node.js da amaliy loyihalar yaratganman.',
            skills: JSON.stringify(['React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS']),
            isOpenToWork: true,
          },
        },
      },
    });
  }
}
