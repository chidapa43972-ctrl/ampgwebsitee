import type { CmsDatabase } from '../types/cms.ts';
import { DEFAULT_TRANSLATION_ENTRIES } from '../i18n/translations.ts';

export const ASSET_IMAGES = {
  hero: '/seed-images/hero.jpg',
  almond: '/seed-images/almond.webp',
  progress: '/seed-images/progress.jpg',
  ponpon: '/seed-images/ponpon.jpg',
  fanmeeting: '/seed-images/fanmeeting.jpg',
  venue: '/seed-images/venue.png',
  song1: '/seed-images/song-just-be.jpg',
  song2: '/seed-images/song-shake.jpg',
  song3: '/seed-images/song-worth-the-wait.jpg',
  achievementLoveSick: '/seed-images/ach-lovesick.jpg',
  achievementOranges: '/seed-images/ach-oranges.jpg',
  achievementBoxOffice: '/seed-images/ach-boxoffice.jpg',
  achievementPraew: '/seed-images/ach-praew.jpg',
  achievementLoveAfterClass: '/seed-images/ach-loveafterclass.jpg',
  achievementArmShare: '/seed-images/ach-armshare.jpg',
};

const CUSTOM_TRANSLATIONS = DEFAULT_TRANSLATION_ENTRIES.map((entry) => {
  if (entry.key === 'hero.badge') {
    return {
      ...entry,
      en: 'WEBSITE FOR ALMONDPROGRESS',
      th: 'รวบรวมข้อมูลของแอลม่อนโปรเกรส',
    };
  }
  if (entry.key === 'countdown.heading') {
    return {
      ...entry,
      en: 'COUNTDOWN',
      th: 'นับถอยหลังสู่งานสำคัญ',
    };
  }
  if (entry.key === 'footer.socials') {
    return {
      ...entry,
      en: 'ALMONDPROGRESS SOCIAL',
      th: 'ช่องทางการติดตามของแอลม่อนโปรเกรส',
    };
  }
  if (entry.key === 'footer.independentNote') {
    return {
      ...entry,
      en: 'WEBSITE FOR ALMONDPROGRESS',
      th: 'เว็บไซต์ของแอลม่อนโปรเกรส',
    };
  }
  return entry;
});

const BASE_SEED = {
  settings: {
    brandName: 'ALMONDPROGRESS WEBSITE',
    fanbaseIdentity: {
      en: 'WEBSITE FOR ALMONDPROGRESS',
      th: 'รวบรวมข้อมูลของแอลม่อนโปรเกรส',
    },
    tagline: {
      en: 'WELCOME TO MY ALL ABOUT ALMONDPROGRESS',
      th: 'ยินดีต้อนรับเข้าสู่แอลม่อนโปรเกรสเว็บไซต์',
    },
    heroWelcome: {
      en: 'PSPW is a fandom name created by combining the names of both Almond and Progress, representing the bond and connection between the two.',
      th: 'PSPW คือชื่อแฟนด้อมที่เกิดจากการนำชื่อของแอลม่อนและโปรเกรสมาผสมกัน',
    },
    heroImage: ASSET_IMAGES.hero,
    ponPonCornerMessage: {
      en: 'PONPON — a character representing the fans of Almond–Progress. Introducing a bright and playful little monkey, full of energy, cuteness, and a smile. With an almond-shaped head representing Almond and a lively, playful spirit representing Progress. PONPON is ready to charm, spread cheerfulness, bring laughter, and steal the hearts of everyone he meets.',
      th: 'PONPON (ป้อนป้อน) คาแรกเตอร์ตัวแทนแฟนคลับของ แอลม่อน - โปรเกรส เจ้าลิงน้อยจอมซนแสนสดใส ที่เต็มไปด้วยพลัง ความน่ารัก และรอยยิ้ม หัวทรงเมล็ดอัลมอนด์ที่เป็นตัวแทนของแอลม่อน และความซุกซนสดใสที่เป็นตัวแทนของโปรเกรส ทำให้ PONPON กลายเป็นเจ้าลิงน้อยที่พร้อมจะออกไปอ้อน แจกความสดใส สร้างเสียงหัวเราะ และขโมยหัวใจของทุกคนที่ได้พบเจอ',
    },
    contactEmail: 'ALMONDPROGRESS WEBSITE',
    disclaimer: {
      en: 'This website serves as a dedicated archive of Almond and Progress, bringing together their biographies, achievements, activities, and variety show appearances in one place. It aims to preserve their memorable moments and milestones while providing fans with an easy and convenient way to explore, discover, and revisit their journey and works.',
      th: 'เว็บไซต์นี้จัดทำขึ้นเพื่อรวบรวมข้อมูลประวัติส่วนตัว ผลงาน กิจกรรม และรายการวาไรตี้ต่าง ๆ ที่ แอลม่อนและโปรเกรส ได้เข้าร่วม เพื่อเป็นแหล่งรวบรวมข้อมูลและบันทึกทุกช่วงเวลา ความสำเร็จ และผลงานของทั้งสองคนไว้ให้แฟน ๆ สามารถติดตาม ค้นหา และย้อนชมผลงานที่ผ่านมา',
    },
    copyrightText: '© 2026–2027 ALMONDPROGRESS WEBSITE BY @chixdjn_',
    socialLinks: [
      {
        platform: 'X',
        handle: '@almondsleepp',
        url: 'https://x.com/almondsleepp',
      },
      {
        platform: 'X',
        handle: '@___progresss___',
        url: 'https://x.com/___progresss___',
      },
      {
        platform: 'Instagram',
        handle: '@almondbabybigboy',
        url: 'https://www.instagram.com/almondbabybigboy',
      },
      {
        platform: 'Instagram',
        handle: '@___progresss___',
        url: 'https://www.instagram.com/___progresss___/',
      },
    ],
  },
  profiles: [
    {
      id: 'prof-almond',
      slug: 'almond',
      roleType: 'member',
      fullName: {
        en: 'Almond Poomsuwan Suwansatit',
        th: 'แอลม่อน ภูมิสุวรรณ สุวรรณสถิตย์',
      },
      nickname: {
        en: 'Almond',
        th: 'แอลม่อน',
      },
      tagline: {
        en: 'ACTOR',
        th: 'นักแสดง',
      },
      bio: {
        en: 'Almond Poomsuwan Suwansatit is a GMMTV actor admired for his sincerity, bright energy, and memorable chemistry with Progress.',
        th: 'แอลม่อน ภูมิสุวรรณ สุวรรณสถิตย์ นักแสดงสังกัด GMMTV ที่เป็นที่รักของแฟนๆ ด้วยความจริงใจ ความสดใส และเคมีที่ลงตัวคู่กับโปรเกรส',
      },
      photoUrl: ASSET_IMAGES.almond,
      birthDate: '2007-10-30',
      affiliation: {
        en: 'GMMTV',
        th: 'GMMTV (จีเอ็มเอ็มทีวี)',
      },
      debutYear: '2024',
      interests: {
        en: ['LEGO', 'BASKETBALL', 'DRIVING'],
        th: ['เลโก้', 'บาสเกตบอล', 'การขับรถ'],
      },
      facts: {
        en: [
          'Full Name: Poomsuwan Suwansatit',
          'Nickname: Almond',
          'Blood Type: O',
          'Weight: 56 kg',
          'Height: 182 cm',
          'Education: Yothinburana School',
          'Favorite Foods: Japanese food, Yen Ta Fo (Thai pink noodle soup), and Hainanese chicken rice',
          'Favorite Drinks: Milk tea and water',
          'Pets: Cat',
          'Shirt Size: 44"–46"',
          'Pants Size: 31"–32"',
          'Shoe Size: 43',
          'Ring Size: Size 8',
        ],
        th: [
          'ชื่อ : ภูมิสุวรรณ สุวรรณสถิตย์',
          'ชื่อเล่น : แอลม่อน',
          'กรุ๊ปเลือด : O',
          'น้ำหนัก : 56 กิโลกรัม',
          'ส่วนสูง : 182 เซนติเมตร',
          'การศึกษา : โรงเรียนโยธินบูรณะ',
          'อาหาร : อาหารญี่ปุ่น / เย็นตาโฟ / ข้าวมันไก่',
          'เครื่องดื่ม : ชานม / น้ำเปล่า',
          'สัตว์เลี้ยง : แมว',
          'ไซส์เสื้อ : 44"-46"',
          'ไซส์กางเกง : 31"-32"',
          'ไซส์รองเท้า : 43 cm.',
          'ไซส์แหวน : Size 8',
        ],
      },
      socialLinks: [
        {
          platform: 'Instagram',
          handle: '@almondbabybigboy',
          url: 'https://www.instagram.com/almondbabybigboy',
        },
        {
          platform: 'X',
          handle: '@almondsleepp',
          url: 'https://x.com/almondsleepp',
        },
        {
          platform: 'TikTok',
          handle: '@almondbabybigboy',
          url: 'https://www.tiktok.com/@almondbabybigboy',
        },
      ],
      selectedWorks: [
        {
          year: '2024',
          title: {
            en: 'LOVESICK2024',
            th: 'ชุลมุนกางเกงน้ำเงิน',
          },
          role: {
            en: 'Phun - ACTOR',
            th: 'รับบทเป็น ปุณณ์ - นักแสดง',
          },
          type: 'Series',
        },
        {
          year: '2026',
          title: {
            en: 'When Oranges Fall',
            th: 'ต้นส้มอยู่บ้านเขา แต่ผลส้มหล่นมาบ้านเราตลอดเลย',
          },
          role: {
            en: "KO'2 - ACTOR",
            th: 'รับบทเป็น โก๋ 2 - นักแสดง',
          },
          type: 'Series',
        },
        {
          year: '2026',
          title: {
            en: 'Love After Class',
            th: 'มัธยมพบรัก',
          },
          role: {
            en: 'Lead Cast',
            th: 'นักแสดงนำ',
          },
          type: 'Series',
        },
      ],
      orderIndex: 1,
      status: 'published',
    },
    {
      id: 'prof-progress',
      slug: 'progress',
      roleType: 'member',
      fullName: {
        en: 'Progress Passawish Thamasungkeeti',
        th: 'โปรเกรส ภาสวิชญ์ ธรรมสังคีติ',
      },
      nickname: {
        en: 'Progress',
        th: 'โปรเกรส',
      },
      tagline: {
        en: 'Actor',
        th: 'นักแสดง',
      },
      bio: {
        en: 'Progress Passawish Thamasungkeeti is a GMMTV actor admired for his warm presence, natural charm, and heartfelt performances alongside Almond.',
        th: 'โปรเกรส ภาสวิชญ์ ธรรมสังคีติ นักแสดงสังกัด GMMTV ที่แฟนๆ ประทับใจในความอบอุ่น น่ารัก และความตั้งใจในทุกบทบาทเคียงข้างแอลม่อน',
      },
      photoUrl: ASSET_IMAGES.progress,
      birthDate: '2009-03-26',
      affiliation: {
        en: 'GMMTV',
        th: 'GMMTV (จีเอ็มเอ็มทีวี)',
      },
      debutYear: '2024',
      interests: {
        en: ['Music & Singing', 'Photography', 'Sports'],
        th: ['ดนตรีและร้องเพลง', 'ถ่ายภาพ', 'กีฬา'],
      },
      facts: {
        en: [
          'Full Name: Passawish Thamasungkeeti',
          'Nickname: Progress',
          'Blood Type: B',
          'Weight: 58 kg',
          'Height: 178 cm',
          "Education: Saint Gabriel's College",
          'Favorite Foods: Daifuku, steak, Som Tum (papaya salad), and sashimi',
          'Pets: Cat',
          'Shirt Size: 42"–44"',
          'Pants Size: 30"',
          'Shoe Size: 44',
          'Ring Size: US Size 8',
        ],
        th: [
          'ชื่อ : ภาสวิชญ์ ธรรมสังคีติ',
          'ชื่อเล่น : โปรเกรส',
          'กรุ๊ปเลือด : B',
          'น้ำหนัก : 58 กิโลกรัม',
          'ส่วนสูง : 178 เซนติเมตร',
          'การศึกษา : โรงเรียนเซนต์คาเบรียล',
          'อาหาร : ไดฟูกุ / สเต๊ก / ส้มตำ / ซาซิมิ',
          'สัตว์เลี้ยง : แมว',
          'ไซส์เสื้อ : 42"-44"',
          'ไซส์กางเกง : 30"',
          'ไซส์รองเท้า : 44 cm.',
          'ไซส์แหวน : Size 8',
        ],
      },
      socialLinks: [
        {
          platform: 'Instagram',
          handle: '@___progresss___',
          url: 'https://www.instagram.com/___progresss___/',
        },
        {
          platform: 'X',
          handle: '@___progresss___',
          url: 'https://x.com/___progresss___',
        },
        {
          platform: 'TikTok',
          handle: '@___progresss___',
          url: 'https://www.tiktok.com/@___progresss___',
        },
      ],
      selectedWorks: [
        {
          year: '2024',
          title: {
            en: 'LOVESICK2024',
            th: 'ชุลมุนกางเกงน้ำเงิน',
          },
          role: {
            en: 'Noh - ACTOR',
            th: 'รับบทเป็น โน่ - นักแสดง',
          },
          type: 'Series',
        },
        {
          year: '2026',
          title: {
            en: 'When Oranges Fall',
            th: 'ต้นส้มอยู่บ้านเขา แต่ผลส้มหล่นมาบ้านเราตลอดเลย',
          },
          role: {
            en: "KO'1 - ACTOR",
            th: 'รับบทเป็น โก๋ 1 - นักแสดง',
          },
          type: 'Series',
        },
        {
          year: '2026',
          title: {
            en: 'Love After Class',
            th: 'มัธยมพบรัก',
          },
          role: {
            en: 'Lead Cast',
            th: 'นักแสดงนำ',
          },
          type: 'Series',
        },
      ],
      orderIndex: 2,
      status: 'published',
    },
    {
      id: 'prof-ponpon',
      slug: 'ponpon',
      roleType: 'mascot',
      fullName: {
        en: 'Pon Pon — Almondprogress Mascot',
        th: 'ป้อนป้อน — มาสคอตประจำบ้าน Almondprogress',
      },
      nickname: {
        en: 'Pon Pon',
        th: 'ป้อนป้อน',
      },
      tagline: {
        en: 'Official Fanbase Mascot',
        th: 'มาสคอตประจำบ้านแอลม่อนโปรเกรส',
      },
      bio: {
        en: 'PONPON — a character representing the fans of Almond–Progress. Introducing a bright and playful little monkey, full of energy, cuteness, and a smile. With an almond-shaped head representing Almond and a lively, playful spirit representing Progress. PONPON is ready to charm, spread cheerfulness, bring laughter, and steal the hearts of everyone he meets.',
        th: 'PONPON (ป้อนป้อน) คาแรกเตอร์ตัวแทนแฟนคลับของ แอลม่อน - โปรเกรส เจ้าลิงน้อยจอมซนแสนสดใส ที่เต็มไปด้วยพลัง ความน่ารัก และรอยยิ้ม หัวทรงเมล็ดอัลมอนด์ที่เป็นตัวแทนของแอลม่อน และความซุกซนสดใสที่เป็นตัวแทนของโปรเกรส ทำให้ PONPON กลายเป็นเจ้าลิงน้อยที่พร้อมจะออกไปอ้อน แจกความสดใส สร้างเสียงหัวเราะ และขโมยหัวใจของทุกคนที่ได้พบเจอ',
      },
      photoUrl: ASSET_IMAGES.ponpon,
      birthDate: '2026-06-10',
      affiliation: {
        en: 'GMMTV',
        th: 'GMMTV',
      },
      debutYear: '2026',
      interests: {
        en: ['Collecting Event Hashtags', 'Warm Sky-Blue & Mint Vibes'],
        th: ['สะสมแฮชแท็กงานอีเวนต์', 'ส่งต่อพลังบวกสีฟ้ามิ้นต์'],
      },
      facts: {
        en: ['Almond-shaped head representing Almond & lively playful spirit representing Progress.'],
        th: ['หัวทรงเมล็ดอัลมอนด์ตัวแทนแอลม่อน พร้อมความซุกซนสดใสตัวแทนโปรเกรส'],
      },
      socialLinks: [
        {
          platform: 'X',
          handle: '@PONPON_gmmtv',
          url: 'https://x.com/PONPON_gmmtv',
        },
        {
          platform: 'Instagram',
          handle: '@ponpon_gmmtv',
          url: 'https://www.instagram.com/ponpon_gmmtv/',
        },
        {
          platform: 'TikTok',
          handle: '@ponpon_gmmtv',
          url: 'https://www.tiktok.com/@ponpon_gmmtv',
        },
      ],
      selectedWorks: [],
      orderIndex: 3,
      status: 'published',
    },
  ],
  news: [
    {
      id: 'news-1797408286079',
      title: {
        en: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND',
        th: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND',
      },
      summary: {
        en: 'Saturday, January 23, 2027 · 5:00 PM · MCC HALL, The Mall Lifestore Ngamwongwan + TTM LIVE',
        th: 'วันเสาร์ที่ 23 มกราคม 2570 · 17:00 น. · MCC HALL เดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน + TTM LIVE',
      },
      content: {
        en: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND takes place on Saturday, January 23, 2027, at 5:00 PM at MCC HALL, 3rd Floor, The Mall Lifestore Ngamwongwan, with worldwide live streaming via TTM LIVE.',
        th: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND จัดขึ้นในวันเสาร์ที่ 23 มกราคม 2570 เวลา 17:00 น. ณ MCC HALL ชั้น 3 เดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน พร้อมรับชมการถ่ายทอดสดทั่วโลกผ่าน TTM LIVE',
      },
      category: {
        en: 'Update',
        th: 'อัปเดต',
      },
      coverImage: ASSET_IMAGES.fanmeeting,
      publishedAt: '2027-01-23',
      sourceUrl: 'https://x.com/GMMTV/status/2128401713635979567',
      sourceLabel: {
        en: 'Official Source',
        th: 'ลิงก์ต้นทาง',
      },
      status: 'published',
    },
  ],
  schedules: [
    {
      id: 'sch-1',
      title: {
        en: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND',
        th: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND',
      },
      description: {
        en: 'First fan meeting in Thailand of Almond Poomsuwan Suwansatit and Progress Passawish Thamasungkeeti, with worldwide live streaming via TTM LIVE.',
        th: 'งานแฟนมีตติ้งครั้งแรกในประเทศไทยของ แอลม่อน ภูมิสุวรรณ และ โปรเกรส ภาสวิชญ์ ไลฟ์สตรีมมิ่งทาง TTM LIVE',
      },
      eventDate: '2027-01-23',
      startTime: '17:00',
      endTime: '20:00',
      venue: {
        en: 'MCC Hall, The Mall Lifestore Ngamwongwan · TTM LIVE',
        th: 'MCC Hall เดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน · TTM LIVE',
      },
      category: 'Fan Meeting',
      confirmation: 'confirmed',
      isFeaturedCountdown: true,
      photos: [ASSET_IMAGES.fanmeeting],
      sourceUrl: 'https://www.thaiticketmajor.com',
      hashtags: ['#AlmondProgressFanMeeting'],
      keywords: {
        en: ['ALMOND PROGRESS 1st FAN MEETING', 'MCC Hall Ngamwongwan', 'TTM LIVE'],
        th: ['แฟนมีตติ้งอัลมอนด์โปรเกรส', 'เอ็มซีซี ฮอลล์ งามวงศ์วาน', 'TTM LIVE'],
      },
      status: 'published',
    },
  ],
  hashtags: [
    {
      id: 'ht-1',
      scheduleId: 'sch-1',
      tag: '#AlmondProgressFanMeeting',
      keywordEn: 'ALMOND PROGRESS 1st FAN MEETING',
      keywordTh: 'แฟนมีตของแอลม่อนโปรเกรส',
      eventDate: '2027-01-23',
      status: 'published',
    },
  ],
  achievements: [
    {
      id: 'ach-armshare',
      title: {
        en: 'ARM SHARE — Talk with Mascots & Almond–Progress',
        th: 'ARM SHARE — คุยกับหลานๆ! และ แอลม่อน - โปรเกรส (พร้อมน้องป้อนป้อน)',
      },
      description: {
        en: 'Special GMMTV ARM SHARE podcast episode featuring Almond, Progress, and mascot Pon Pon.',
        th: 'รายการพิเศษ ARM SHARE คุยกับหลานๆ และ แอลม่อน-โปรเกรส พร้อมน้องป้อนป้อน',
      },
      category: 'Television Shows',
      year: '2026',
      dateLabel: '2026',
      coverImage: ASSET_IMAGES.achievementArmShare,
      galleryImages: [],
      referenceUrl: '',
      referenceLabel: {
        en: 'GMMTV ARM SHARE',
        th: 'รายการ ARM SHARE',
      },
      featured: true,
      status: 'published',
    },
    {
      id: 'ach-praew-2026',
      title: {
        en: 'Praew Awards 2026 — Rising Star of the Year',
        th: 'แพรว Awards 2026 — รางวัล Rising Star of the Year (ศิลปินดาวรุ่งมาแรง)',
      },
      description: {
        en: 'Almond & Progress honored as Rising Star of the Year at Praew Awards 2026.',
        th: 'แอลม่อนและโปรเกรสได้รับรางวัลศิลปินดาวรุ่งมาแรง (Rising Star of the Year) จากงาน แพรว Awards 2026',
      },
      category: 'Awards',
      year: '2026',
      dateLabel: '2026',
      coverImage: ASSET_IMAGES.achievementPraew,
      galleryImages: [],
      referenceUrl: '',
      referenceLabel: {
        en: 'Praew Awards 2026',
        th: 'รางวัลแพรว Awards 2026',
      },
      featured: true,
      status: 'published',
    },
    {
      id: 'ach-love-after-class',
      title: {
        en: 'Love After Class (มัธยมพบรัก)',
        th: 'มัธยมพบรัก (Love After Class)',
      },
      description: {
        en: 'GMMTV & Studio Wabi Sabi youth series starring Almond Poomsuwan and Progress Passawish alongside Keaton and Tor.',
        th: 'ซีรีส์เรื่องใหม่จาก GMMTV และ Studio Wabi Sabi นำแสดงโดย แอลม่อน ภูมิสุวรรณ และ โปรเกรส ภาสวิชญ์',
      },
      category: 'Series',
      year: '2026',
      dateLabel: '2026',
      coverImage: ASSET_IMAGES.achievementLoveAfterClass,
      galleryImages: [],
      referenceUrl: '',
      referenceLabel: {
        en: '#LoveAfterClass',
        th: '#LoveAfterClass',
      },
      featured: true,
      status: 'published',
    },
    {
      id: 'ach-oranges-fall',
      title: {
        en: 'When Oranges Fall',
        th: 'ต้นส้มอยู่บ้านเขา แต่ผลส้มหล่นมาบ้านเราตลอดเลย (When Oranges Fall)',
      },
      description: {
        en: "GMMTV series starring Almond Poomsuwan (KO'2) and Progress Passawish (KO'1).",
        th: 'ซีรีส์จาก GMMTV ที่แอลม่อนรับบท โก๋ 2 และโปรเกรสรับบท โก๋ 1',
      },
      category: 'Series',
      year: '2026',
      dateLabel: '2026',
      coverImage: ASSET_IMAGES.achievementOranges,
      galleryImages: [],
      referenceUrl: '',
      referenceLabel: {
        en: '#WhenOrangesFall',
        th: '#WhenOrangesFall',
      },
      featured: true,
      status: 'published',
    },
    {
      id: 'ach-box-office-2024',
      title: {
        en: 'Thailand Box Office Awards 2024',
        th: 'Thailand Box Office Awards 2024',
      },
      description: {
        en: 'Almond & Progress attending the Thailand Box Office Awards 2024 ceremony.',
        th: 'แอลม่อนและโปรเกรสเข้าร่วมงานประกาศรางวัล Thailand Box Office Awards 2024',
      },
      category: 'Awards',
      year: '2024',
      dateLabel: '2024',
      coverImage: ASSET_IMAGES.achievementBoxOffice,
      galleryImages: [],
      referenceUrl: '',
      referenceLabel: {
        en: 'Award Ceremony',
        th: 'งานประกาศรางวัล',
      },
      featured: false,
      status: 'published',
    },
    {
      id: 'ach-lovesick-2024',
      title: {
        en: 'LoveSick 2024 (Phun & Noh)',
        th: 'LoveSick The Series 2024 — แอลม่อน รับบท "ปุณณ์" & โปรเกรส รับบท "โน่"',
      },
      description: {
        en: 'Debut series from TIA51 starring Almond Poomsuwan as Phun and Progress Passawish as Noh (July 2024).',
        th: 'ผลงานซีรีส์เปิดตัวจาก TIA51 ที่แอลม่อนรับบท "ปุณณ์" และโปรเกรสรับบท "โน่"',
      },
      category: 'Series',
      year: '2024',
      dateLabel: 'July 2024',
      coverImage: ASSET_IMAGES.achievementLoveSick,
      galleryImages: [],
      referenceUrl: '',
      referenceLabel: {
        en: 'LoveSick 2024',
        th: 'LoveSick 2024',
      },
      featured: true,
      status: 'published',
    },
  ],
  venues: [
    {
      id: 'venue-mcc',
      name: {
        en: 'MCC Hall, The Mall Lifestore Ngamwongwan',
        th: 'MCC Hall เดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน',
      },
      address: {
        en: '4th Floor, The Mall Lifestore Ngamwongwan, 30/39-50 Ngamwongwan Rd, Bang Khen, Mueang Nonthaburi, Nonthaburi 11000, Thailand',
        th: 'ชั้น 4 ศูนย์การค้าเดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน 30/39-50 ถ.งามวงศ์วาน ต.บางเขน อ.เมืองนนทบุรี จ.นนทบุรี 11000',
      },
      cityCountry: {
        en: 'Nonthaburi, Thailand',
        th: 'นนทบุรี ประเทศไทย',
      },
      photos: [ASSET_IMAGES.venue],
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=MCC+Hall+The+Mall+Lifestore+Ngamwongwan',
      transportation: {
        en: 'Accessible via MRT Pink Line (Nonthaburi Civic Center / Khae Rai connection + shuttle/taxi along Ngamwongwan Rd), MRT Purple Line (Ministry of Public Health / Nonthaburi Civic Center), or Sri Rat Expressway (Ngamwongwan Exit). Public buses: 24, 63, 69, 104, 114, 134, 191, 522, 545.',
        th: 'เดินทางสะดวกด้วยรถไฟฟ้าสายสีชมพูและสายสีม่วง (สถานีศูนย์ราชการนนทบุรี ต่อรถสาธารณะ/แท็กซี่บนถนนงามวงศ์วาน) หรือทางพิเศษศรีรัช (ทางออกงามวงศ์วาน) รวมถึงรถประจำทางสาย 24, 63, 69, 104, 114, 134, 191, 522 และ 545',
      },
      seatingDisclaimer: {
        en: 'Interactive seating zones (A1–E4), tier colors, and ticket prices (6,500 / 4,900 / 3,900 / 3,500 / 3,000 / 2,500 / 2,000 / 1,500 THB) are arranged after the official GMMTV seating chart. Please refer to ThaiTicketMajor for exact seat numbers and live availability.',
        th: 'ผังโซนที่นั่งแบบโต้ตอบ (A1–E4) สีโซน และราคาบัตร (6,500 / 4,900 / 3,900 / 3,500 / 3,000 / 2,500 / 2,000 / 1,500 บาท) อ้างอิงตามผังงานอย่างเป็นทางการของ GMMTV โปรดตรวจสอบเลขที่นั่งและสถานะบัตรคงเหลือที่หน้าเว็บไซต์ ThaiTicketMajor',
      },
    },
  ],
  seatingSections: [
    {
      id: 'seat-a2',
      venueId: 'venue-mcc',
      code: 'A2',
      name: {
        en: 'Zone A2 — 6,500 THB (Front Center Left)',
        th: 'โซน A2 — ราคา 6,500 บาท (หน้าเวทีกลางซ้าย)',
      },
      tier: 'Front Tier',
      colorHex: '#155196',
      description: {
        en: 'Front-center floor zone directly beside the main thrust catwalk and center A-stage platform.',
        th: 'โซนแถวหน้าสุดฝั่งซ้าย ติดเวทีหลัก ทางเดินยื่น และสเตจตัว A ตรงกลาง',
      },
      notes: {
        en: 'Ticket Price: 6,500 THB · Available online at thaiticketmajor.com on Dec 13, 2026 (10:00 AM).',
        th: 'ราคาบัตร 6,500 บาท · จำหน่ายออนไลน์ 13 ธ.ค. 2569 เวลา 10:00 น. ทาง thaiticketmajor.com',
      },
      isReferenceDemo: false,
      posX: -2.4,
      posY: 0.2,
      posZ: -0.8,
      width: 3.1,
      depth: 4.2,
      height: 0.35,
      rotY: 0,
    },
    {
      id: 'seat-a3',
      venueId: 'venue-mcc',
      code: 'A3',
      name: {
        en: 'Zone A3 — 6,500 THB (Front Center Right)',
        th: 'โซน A3 — ราคา 6,500 บาท (หน้าเวทีกลางขวา)',
      },
      tier: 'Front Tier',
      colorHex: '#155196',
      description: {
        en: 'Front-center floor zone symmetrical to A2, flanking the thrust catwalk and center A-stage.',
        th: 'โซนแถวหน้าสุดฝั่งขวา สมมาตรกับโซน A2 ติดทางเดินยื่นและสเตจตัว A ตรงกลาง',
      },
      notes: {
        en: 'Ticket Price: 6,500 THB · Available online at thaiticketmajor.com on Dec 13, 2026 (10:00 AM).',
        th: 'ราคาบัตร 6,500 บาท · จำหน่ายออนไลน์ 13 ธ.ค. 2569 เวลา 10:00 น. ทาง thaiticketmajor.com',
      },
      isReferenceDemo: false,
      posX: 2.4,
      posY: 0.2,
      posZ: -0.8,
      width: 3.1,
      depth: 4.2,
      height: 0.35,
      rotY: 0,
    },
    {
      id: 'seat-a1',
      venueId: 'venue-mcc',
      code: 'A1',
      name: {
        en: 'Zone A1 — 3,900 THB (Front Left Wing)',
        th: 'โซน A1 — ราคา 3,900 บาท (ปีกซ้ายหน้าเวที)',
      },
      tier: 'Front Tier',
      colorHex: '#7C4828',
      description: {
        en: 'Outer left front floor wing angled toward the main stage and left screen wing.',
        th: 'โซนปีกซ้ายด้านหน้า หันเข้าหาเวทีหลักฝั่งซ้ายในมุมมองกว้าง',
      },
      notes: {
        en: 'Ticket Price: 3,900 THB · Maximum 6 tickets per ID card / passport.',
        th: 'ราคาบัตร 3,900 บาท · จำกัดการซื้อสูงสุด 6 ใบ ต่อ 1 เลขบัตรประชาชน/พาสปอร์ต',
      },
      isReferenceDemo: false,
      posX: -5.2,
      posY: 0.2,
      posZ: -0.6,
      width: 1.7,
      depth: 3.8,
      height: 0.35,
      rotY: 0,
    },
    {
      id: 'seat-a4',
      venueId: 'venue-mcc',
      code: 'A4',
      name: {
        en: 'Zone A4 — 3,900 THB (Front Right Wing)',
        th: 'โซน A4 — ราคา 3,900 บาท (ปีกขวาหน้าเวที)',
      },
      tier: 'Front Tier',
      colorHex: '#7C4828',
      description: {
        en: 'Outer right front floor wing angled toward the main stage and right screen wing.',
        th: 'โซนปีกขวาด้านหน้า หันเข้าหาเวทีหลักฝั่งขวาในมุมมองกว้าง',
      },
      notes: {
        en: 'Ticket Price: 3,900 THB · Maximum 6 tickets per ID card / passport.',
        th: 'ราคาบัตร 3,900 บาท · จำกัดการซื้อสูงสุด 6 ใบ ต่อ 1 เลขบัตรประชาชน/พาสปอร์ต',
      },
      isReferenceDemo: false,
      posX: 5.2,
      posY: 0.2,
      posZ: -0.6,
      width: 1.7,
      depth: 3.8,
      height: 0.35,
      rotY: 0,
    },
    {
      id: 'seat-b2',
      venueId: 'venue-mcc',
      code: 'B2',
      name: {
        en: 'Zone B2 — 4,900 THB (Center Floor Left)',
        th: 'โซน B2 — ราคา 4,900 บาท (กลางฮอลล์ฝั่งซ้าย)',
      },
      tier: 'Center Tier',
      colorHex: '#2E9E47',
      description: {
        en: 'Directly behind the center A-stage platform with clear straight-on sightlines to both performers.',
        th: 'โซนถัดจากสเตจตัว A ด้านหน้า มองเห็นศิลปินบนเวทียื่นและเวทีหลักได้ตรงและชัดเจน',
      },
      notes: {
        en: 'Ticket Price: 4,900 THB · Green Tier.',
        th: 'ราคาบัตร 4,900 บาท · โซนสีเขียว',
      },
      isReferenceDemo: false,
      posX: -2.1,
      posY: 0.3,
      posZ: 3.6,
      width: 3.6,
      depth: 2.6,
      height: 0.52,
      rotY: 0,
    },
    {
      id: 'seat-b3',
      venueId: 'venue-mcc',
      code: 'B3',
      name: {
        en: 'Zone B3 — 4,900 THB (Center Floor Right)',
        th: 'โซน B3 — ราคา 4,900 บาท (กลางฮอลล์ฝั่งขวา)',
      },
      tier: 'Center Tier',
      colorHex: '#2E9E47',
      description: {
        en: 'Directly behind A3 and the center A-stage with balanced front-center perspective.',
        th: 'โซนถัดจาก A3 และสเตจตัว A ตรงกลาง มุมมองสมดุลทั้งเวทีหลักและสเตจยื่น',
      },
      notes: {
        en: 'Ticket Price: 4,900 THB · Green Tier.',
        th: 'ราคาบัตร 4,900 บาท · โซนสีเขียว',
      },
      isReferenceDemo: false,
      posX: 2.1,
      posY: 0.3,
      posZ: 3.6,
      width: 3.6,
      depth: 2.6,
      height: 0.52,
      rotY: 0,
    },
    {
      id: 'seat-b1',
      venueId: 'venue-mcc',
      code: 'B1',
      name: {
        en: 'Zone B1 — 3,500 THB (Mid-Left Wing)',
        th: 'โซน B1 — ราคา 3,500 บาท (ปีกซ้ายช่วงกลาง)',
      },
      tier: 'Center Tier',
      colorHex: '#6AB2EA',
      description: {
        en: 'Left-side floor wing behind A1, flanking B2.',
        th: 'โซนฝั่งซ้ายด้านข้างถัดจาก A1 ขนาบข้างโซน B2',
      },
      notes: {
        en: 'Ticket Price: 3,500 THB · Light Blue Tier.',
        th: 'ราคาบัตร 3,500 บาท · โซนสีฟ้าอ่อน',
      },
      isReferenceDemo: false,
      posX: -5.2,
      posY: 0.3,
      posZ: 3.6,
      width: 1.7,
      depth: 2.6,
      height: 0.52,
      rotY: 0,
    },
    {
      id: 'seat-b4',
      venueId: 'venue-mcc',
      code: 'B4',
      name: {
        en: 'Zone B4 — 3,500 THB (Mid-Right Wing)',
        th: 'โซน B4 — ราคา 3,500 บาท (ปีกขวาช่วงกลาง)',
      },
      tier: 'Center Tier',
      colorHex: '#6AB2EA',
      description: {
        en: 'Right-side floor wing behind A4, flanking B3.',
        th: 'โซนฝั่งขวาด้านข้างถัดจาก A4 ขนาบข้างโซน B3',
      },
      notes: {
        en: 'Ticket Price: 3,500 THB · Light Blue Tier.',
        th: 'ราคาบัตร 3,500 บาท · โซนสีฟ้าอ่อน',
      },
      isReferenceDemo: false,
      posX: 5.2,
      posY: 0.3,
      posZ: 3.6,
      width: 1.7,
      depth: 2.6,
      height: 0.52,
      rotY: 0,
    },
    {
      id: 'seat-c2',
      venueId: 'venue-mcc',
      code: 'C2',
      name: {
        en: 'Zone C2 — 3,900 THB (Center Tier Left)',
        th: 'โซน C2 — ราคา 3,900 บาท (ช่วงกลางฝั่งซ้าย)',
      },
      tier: 'Center Tier',
      colorHex: '#7C4828',
      description: {
        en: 'Mid-hall center block directly behind B2 with wide stage framing.',
        th: 'โซนกลางฮอลล์ด้านหลัง B2 มองเห็นภาพรวมเวทีได้กว้างชัดเจน',
      },
      notes: {
        en: 'Ticket Price: 3,900 THB · Brown Tier.',
        th: 'ราคาบัตร 3,900 บาท · โซนสีน้ำตาล',
      },
      isReferenceDemo: false,
      posX: -2.1,
      posY: 0.45,
      posZ: 6.4,
      width: 3.6,
      depth: 1.6,
      height: 0.72,
      rotY: 0,
    },
    {
      id: 'seat-c3',
      venueId: 'venue-mcc',
      code: 'C3',
      name: {
        en: 'Zone C3 — 3,900 THB (Center Tier Right)',
        th: 'โซน C3 — ราคา 3,900 บาท (ช่วงกลางฝั่งขวา)',
      },
      tier: 'Center Tier',
      colorHex: '#7C4828',
      description: {
        en: 'Mid-hall center block directly behind B3 with wide stage framing.',
        th: 'โซนกลางฮอลล์ด้านหลัง B3 มองเห็นภาพรวมเวทีได้กว้างชัดเจน',
      },
      notes: {
        en: 'Ticket Price: 3,900 THB · Brown Tier.',
        th: 'ราคาบัตร 3,900 บาท · โซนสีน้ำตาล',
      },
      isReferenceDemo: false,
      posX: 2.1,
      posY: 0.45,
      posZ: 6.4,
      width: 3.6,
      depth: 1.6,
      height: 0.72,
      rotY: 0,
    },
    {
      id: 'seat-c1',
      venueId: 'venue-mcc',
      code: 'C1',
      name: {
        en: 'Zone C1 — 3,000 THB (Outer Left Center)',
        th: 'โซน C1 — ราคา 3,000 บาท (ปีกซ้ายช่วงกลางหลัง)',
      },
      tier: 'Center Tier',
      colorHex: '#F27B21',
      description: {
        en: 'Outer left block directly behind B1.',
        th: 'โซนฝั่งซ้ายด้านหลัง B1 ขนาบข้างโซน C2',
      },
      notes: {
        en: 'Ticket Price: 3,000 THB · Orange Tier.',
        th: 'ราคาบัตร 3,000 บาท · โซนสีส้ม',
      },
      isReferenceDemo: false,
      posX: -5.2,
      posY: 0.45,
      posZ: 6.4,
      width: 1.7,
      depth: 1.6,
      height: 0.72,
      rotY: 0,
    },
    {
      id: 'seat-c4',
      venueId: 'venue-mcc',
      code: 'C4',
      name: {
        en: 'Zone C4 — 3,000 THB (Outer Right Center)',
        th: 'โซน C4 — ราคา 3,000 บาท (ปีกขวาช่วงกลางหลัง)',
      },
      tier: 'Center Tier',
      colorHex: '#F27B21',
      description: {
        en: 'Outer right block directly behind B4.',
        th: 'โซนฝั่งขวาด้านหลัง B4 ขนาบข้างโซน C3',
      },
      notes: {
        en: 'Ticket Price: 3,000 THB · Orange Tier.',
        th: 'ราคาบัตร 3,000 บาท · โซนสีส้ม',
      },
      isReferenceDemo: false,
      posX: 5.2,
      posY: 0.45,
      posZ: 6.4,
      width: 1.7,
      depth: 1.6,
      height: 0.72,
      rotY: 0,
    },
    {
      id: 'seat-d1',
      venueId: 'venue-mcc',
      code: 'D1',
      name: {
        en: 'Zone D1 — 2,500 THB (Rear Floor Left)',
        th: 'โซน D1 — ราคา 2,500 บาท (ช่วงหลังฝั่งซ้าย)',
      },
      tier: 'Upper Tier',
      colorHex: '#C48B5C',
      description: {
        en: 'Wide left-side rear section behind C1 & C2 with balanced hall acoustics.',
        th: 'โซนกว้างฝั่งซ้ายด้านหลัง C1 และ C2 มองเห็นบรรยากาศเวทีและจอ LED เต็มตา',
      },
      notes: {
        en: 'Ticket Price: 2,500 THB · Tan Tier.',
        th: 'ราคาบัตร 2,500 บาท · โซนสีน้ำตาลอ่อน',
      },
      isReferenceDemo: false,
      posX: -3.2,
      posY: 0.65,
      posZ: 9.2,
      width: 5.4,
      depth: 2.8,
      height: 1,
      rotY: 0,
    },
    {
      id: 'seat-d2',
      venueId: 'venue-mcc',
      code: 'D2',
      name: {
        en: 'Zone D2 — 2,500 THB (Rear Floor Right)',
        th: 'โซน D2 — ราคา 2,500 บาท (ช่วงหลังฝั่งขวา)',
      },
      tier: 'Upper Tier',
      colorHex: '#C48B5C',
      description: {
        en: 'Wide right-side rear section behind C3 & C4 with balanced hall acoustics.',
        th: 'โซนกว้างฝั่งขวาด้านหลัง C3 และ C4 มองเห็นบรรยากาศเวทีและจอ LED เต็มตา',
      },
      notes: {
        en: 'Ticket Price: 2,500 THB · Tan Tier.',
        th: 'ราคาบัตร 2,500 บาท · โซนสีน้ำตาลอ่อน',
      },
      isReferenceDemo: false,
      posX: 3.2,
      posY: 0.65,
      posZ: 9.2,
      width: 5.4,
      depth: 2.8,
      height: 1,
      rotY: 0,
    },
    {
      id: 'seat-e1',
      venueId: 'venue-mcc',
      code: 'E1',
      name: {
        en: 'Zone E1 — 2,000 THB (Grandstand Seat)',
        th: 'โซน E1 — ราคา 2,000 บาท (ที่นั่งสแตนด์ฝั่งซ้าย)',
      },
      tier: 'Upper Tier',
      colorHex: '#D14845',
      description: {
        en: 'Elevated rear grandstand seating on the far left overlooking the entire MCC Hall.',
        th: 'ที่นั่งอัฒจันทร์สแตนด์ยกระดับฝั่งซ้ายสุด มองเห็นภาพรวมทั้งฮอลล์',
      },
      notes: {
        en: 'Ticket Price: 2,000 THB · Grandstand Seat.',
        th: 'ราคาบัตร 2,000 บาท · ที่นั่ง Grandstand Seat',
      },
      isReferenceDemo: false,
      posX: -5.1,
      posY: 0.9,
      posZ: 12.9,
      width: 1.9,
      depth: 2.8,
      height: 1.4,
      rotY: 0,
    },
    {
      id: 'seat-e2',
      venueId: 'venue-mcc',
      code: 'E2',
      name: {
        en: 'Zone E2 — 2,000 THB (Grandstand Seat)',
        th: 'โซน E2 — ราคา 2,000 บาท (ที่นั่งสแตนด์กลางซ้าย)',
      },
      tier: 'Upper Tier',
      colorHex: '#D14845',
      description: {
        en: 'Elevated rear grandstand seating directly left of the Control booth.',
        th: 'ที่นั่งอัฒจันทร์สแตนด์ยกระดับด้านซ้ายของบูธ CONTROL',
      },
      notes: {
        en: 'Ticket Price: 2,000 THB · Grandstand Seat.',
        th: 'ราคาบัตร 2,000 บาท · ที่นั่ง Grandstand Seat',
      },
      isReferenceDemo: false,
      posX: -2.8,
      posY: 0.9,
      posZ: 12.9,
      width: 1.9,
      depth: 2.8,
      height: 1.4,
      rotY: 0,
    },
    {
      id: 'seat-e3',
      venueId: 'venue-mcc',
      code: 'E3',
      name: {
        en: 'Zone E3 — 2,000 THB (Grandstand Seat)',
        th: 'โซน E3 — ราคา 2,000 บาท (ที่นั่งสแตนด์กลางขวา)',
      },
      tier: 'Upper Tier',
      colorHex: '#D14845',
      description: {
        en: 'Elevated rear grandstand seating directly right of the Control booth.',
        th: 'ที่นั่งอัฒจันทร์สแตนด์ยกระดับด้านขวาของบูธ CONTROL',
      },
      notes: {
        en: 'Ticket Price: 2,000 THB · Grandstand Seat.',
        th: 'ราคาบัตร 2,000 บาท · ที่นั่ง Grandstand Seat',
      },
      isReferenceDemo: false,
      posX: 2.8,
      posY: 0.9,
      posZ: 12.9,
      width: 1.9,
      depth: 2.8,
      height: 1.4,
      rotY: 0,
    },
    {
      id: 'seat-e4',
      venueId: 'venue-mcc',
      code: 'E4',
      name: {
        en: 'Zone E4 — 2,000 THB (Grandstand Seat)',
        th: 'โซน E4 — ราคา 2,000 บาท (ที่นั่งสแตนด์ฝั่งขวา)',
      },
      tier: 'Upper Tier',
      colorHex: '#D14845',
      description: {
        en: 'Elevated rear grandstand seating on the far right overlooking the entire MCC Hall.',
        th: 'ที่นั่งอัฒจันทร์สแตนด์ยกระดับฝั่งขวาสุด มองเห็นภาพรวมทั้งฮอลล์',
      },
      notes: {
        en: 'Ticket Price: 2,000 THB · Grandstand Seat.',
        th: 'ราคาบัตร 2,000 บาท · ที่นั่ง Grandstand Seat',
      },
      isReferenceDemo: false,
      posX: 5.1,
      posY: 0.9,
      posZ: 12.9,
      width: 1.9,
      depth: 2.8,
      height: 1.4,
      rotY: 0,
    },
  ],
  events: [
    {
      id: 'evt-fm-2027',
      venueId: 'venue-mcc',
      title: {
        en: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND',
        th: 'ALMOND PROGRESS 1st FAN MEETING IN THAILAND',
      },
      subtitle: {
        en: 'Starring GMMTV Actors Almond Poomsuwan Suwansatit & Progress Passawish Thamasungkeeti',
        th: 'นำแสดงโดยนักแสดงสังกัด GMMTV แอลม่อน ภูมิสุวรรณ สุวรรณสถิตย์ และ โปรเกรส ภาสวิชญ์ ธรรมสังคีติ',
      },
      posterImage: ASSET_IMAGES.fanmeeting,
      eventDate: '2027-01-23',
      startTime: '17:00',
      endTime: '20:00',
      description: {
        en: 'Join Almond Poomsuwan Suwansatit and Progress Passawish Thamasungkeeti for their very first official fan meeting in Thailand at MCC Hall, The Mall Lifestore Ngamwongwan (Showtime 5:00 PM), with worldwide live streaming via TTM LIVE.',
        th: 'ร่วมเป็นส่วนหนึ่งในงานแฟนมีตติ้งครั้งแรกในประเทศไทยของ แอลม่อน ภูมิสุวรรณ และ โปรเกรส ภาสวิชญ์ วันเสาร์ที่ 23 มกราคม 2570 เวลา 17:00 น. ณ MCC Hall เดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน พร้อมรับชมการถ่ายทอดสดทั่วโลกผ่าน TTM LIVE',
      },
      ticketInfo: {
        en: 'Ticket Prices: 6,500 / 4,900 / 3,900 / 3,500 / 3,000 / 2,500 / 2,000 / 1,500 THB. Tickets for all seats available online only at www.thaiticketmajor.com on 13 December 2026 at 10:00 AM; regular sales via all ThaiTicketMajor channels start 14 December 2026 at 10:00 AM (max 6 tickets per ID card/passport; ID/passport required for ticket collection).',
        th: 'ราคาบัตร: 6,500 / 4,900 / 3,900 / 3,500 / 3,000 / 2,500 / 2,000 / 1,500 บาท เปิดจำหน่ายบัตรออนไลน์ทุกที่นั่งทาง www.thaiticketmajor.com วันที่ 13 ธันวาคม 2569 เวลา 10:00 น. และจำหน่ายปกติทุกช่องทางวันที่ 14 ธันวาคม 2569 เวลา 10:00 น. (จำกัดสิทธิ์ 1 เลขบัตรประชาชน/พาสปอร์ต สูงสุด 6 ใบ)',
      },
      livestreamInfo: {
        en: 'Worldwide Live Streaming available via TTM LIVE (ThaiTicketMajor) for international and remote fans.',
        th: 'สามารถรับชมการถ่ายทอดสดทั่วโลกผ่านระบบ TTM LIVE (ThaiTicketMajor) สำหรับแฟนคลับต่างประเทศและผู้ที่ไม่สะดวกเดินทาง',
      },
      announcements: [
        {
          date: '2026-12-13',
          text: {
            en: 'Online ticket sales open exclusively at www.thaiticketmajor.com starting 10:00 AM.',
            th: 'เปิดจำหน่ายบัตรทุกที่นั่งทางออนไลน์เท่านั้นที่ www.thaiticketmajor.com เวลา 10:00 น.',
          },
        },
        {
          date: '2026-12-14',
          text: {
            en: 'Regular ticket sales open across all ThaiTicketMajor channels from 10:00 AM.',
            th: 'เปิดจำหน่ายบัตรรอบปกติผ่านทุกช่องทางของ ThaiTicketMajor เวลา 10:00 น.',
          },
        },
        {
          date: '2027-01-23',
          text: {
            en: 'Showtime 5:00 PM (ICT) at MCC Hall, The Mall Lifestore Ngamwongwan + TTM LIVE.',
            th: 'วันแสดงจริงเวลา 17:00 น. ณ MCC Hall เดอะมอลล์ ไลฟ์สโตร์ งามวงศ์วาน และ TTM LIVE',
          },
        },
      ],
      sourceUrl: 'https://www.thaiticketmajor.com',
      sourceLabel: {
        en: 'ThaiTicketMajor / Official Info',
        th: 'ข้อมูลอ้างอิง ThaiTicketMajor',
      },
      isFeatured: true,
      status: 'published',
    },
  ],
  galleries: [],
  songs: [
    {
      id: 'song-worth-the-wait',
      title: {
        en: 'Worth the Wait (คุ้มค่าการรอคอย)',
        th: 'คุ้มค่าการรอคอย (Worth the wait)',
      },
      artist: {
        en: 'Almond & Progress',
        th: 'แอลม่อน & โปรเกรส (Almond & Progress)',
      },
      projectLabel: {
        en: 'OST. When Oranges Fall',
        th: 'เพลงประกอบซีรีส์ ต้นส้มอยู่บ้านเขา แต่ผลส้มหล่นมาบ้านเราตลอดเลย',
      },
      releaseYear: '2026',
      coverImage: ASSET_IMAGES.song3,
      youtubeUrl:
        'https://www.youtube.com/results?search_query=%E0%B8%84%E0%B8%B8%E0%B9%89%E0%B8%A1%E0%B8%84%E0%B9%88%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A3%E0%B8%AD%E0%B8%84%E0%B8%AD%E0%B8%A2+Almond+Progress',
      spotifyUrl:
        'https://open.spotify.com/search/%E0%B8%84%E0%B8%B8%E0%B9%89%E0%B8%A1%E0%B8%84%E0%B9%88%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A3%E0%B8%AD%E0%B8%84%E0%B8%AD%E0%B8%A2',
      appleMusicUrl: '',
      note: {
        en: 'Official duet soundtrack sung by Almond & Progress for When Oranges Fall.',
        th: 'เพลงร้องคู่ประกอบซีรีส์ ต้นส้มอยู่บ้านเขา แต่ผลส้มหล่นมาบ้านเราตลอดเลย โดย แอลม่อน และ โปรเกรส',
      },
      featuredOnHome: true,
      status: 'published',
    },
    {
      id: 'song-shake',
      title: {
        en: 'Shake (สั่น)',
        th: 'สั่น (Shake)',
      },
      artist: {
        en: 'Almond & Progress',
        th: 'แอลม่อน & โปรเกรส (Almond x Progress)',
      },
      projectLabel: {
        en: 'OST. LoveSick 2024',
        th: 'เพลงประกอบซีรีส์ LoveSick 2024 ชุลมุนกางเกงน้ำเงิน',
      },
      releaseYear: '2024',
      coverImage: ASSET_IMAGES.song2,
      youtubeUrl:
        'https://www.youtube.com/results?search_query=%E0%B8%AA%E0%B8%B1%E0%B9%88%E0%B8%99+Shake+LoveSick+2024',
      spotifyUrl: 'https://open.spotify.com/search/%E0%B8%AA%E0%B8%B1%E0%B9%88%E0%B8%99%20Shake',
      appleMusicUrl: '',
      note: {
        en: 'Vibrant soundtrack from LoveSick 2024 featuring Phun & Noh.',
        th: 'เพลงจังหวะสดใสประกอบซีรีส์ LoveSick 2024 (ปุณณ์ - โน่)',
      },
      featuredOnHome: true,
      status: 'published',
    },
    {
      id: 'song-lovesick-1',
      title: {
        en: 'Just Be... (ขอแค่เป็น)',
        th: 'ขอแค่เป็น (Just Be...)',
      },
      artist: {
        en: 'Almond Poomsuwan',
        th: 'แอลม่อน ภูมิสุวรรณ (Almond Poomsuwan)',
      },
      projectLabel: {
        en: 'OST. LoveSick 2024',
        th: 'เพลงประกอบซีรีส์ LoveSick 2024 ชุลมุนกางเกงน้ำเงิน',
      },
      releaseYear: '2024',
      coverImage: ASSET_IMAGES.song1,
      youtubeUrl:
        'https://www.youtube.com/results?search_query=%E0%B8%82%E0%B8%AD%E0%B9%81%E0%B8%84%E0%B9%88%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%99+Almond+Poomsuwan',
      spotifyUrl:
        'https://open.spotify.com/search/%E0%B8%82%E0%B8%AD%E0%B9%81%E0%B8%84%E0%B9%88%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%99',
      appleMusicUrl: '',
      note: {
        en: 'Signature soundtrack from LoveSick 2024 (Phun & Noh), cherished by fans from the series and live stages.',
        th: 'เพลงประกอบซีรีส์ LoveSick 2024 (ปุณณ์ - โน่) ที่แฟนคลับผูกพันและร่วมร้องด้วยกันในทุกสเตจ',
      },
      featuredOnHome: true,
      status: 'published',
    },
  ],
} as Omit<CmsDatabase, 'translations'>;

export const INITIAL_CMS_DATA: CmsDatabase = {
  ...BASE_SEED,
  translations: CUSTOM_TRANSLATIONS,
};
