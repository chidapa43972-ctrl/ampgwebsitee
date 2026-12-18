import type {
  AchievementCategory,
  Language,
  ScheduleCategory,
  TranslationEntry,
} from '../types/cms.ts';

export const STATIC_TRANSLATIONS = {
  en: {
    nav: {
      home: 'Home',
      profile: 'Profile',
      schedule: 'Schedule',
      achievements: 'Achievements',
      songs: 'Songs',
      fanMeeting: 'Fan Meeting',
      admin: 'Admin Portal',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      mobileHome: 'Home',
      mobileProfile: 'Profile',
      mobileSchedule: 'Schedule',
      mobileAchievements: 'Works',
      mobileFanMeeting: 'Fan Meet',
    },
    hero: {
      exploreProfile: 'Explore Profile',
      latestUpdates: 'Latest Updates',
      listenSongs: 'Duo Songs',
    },
    home: {
      upcomingSchedule: 'Upcoming Schedule',
      upcomingSubtitle: 'Next confirmed and tentative activities for Almond & Progress.',
      viewAllSchedule: 'View All Schedule',
      viewDetails: 'View Details',
      countdownLabel: 'Countdown to Featured Event',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
      latestUpdates: 'Latest Updates',
      latestSubtitle: 'News, organizer announcements, and community highlights.',
      originalSource: 'Original Source',
      featuredAchievements: 'Featured Achievements',
      achievementsSubtitle: 'Selected series, music, performances, and special milestones.',
      viewAll: 'View All',
      ponPonTitle: 'Pon Pon Corner',
      ponPonLink: 'Meet Pon Pon',
      previewNotice: 'Local Full-Stack Preview Mode',
    },
    profile: {
      title: 'Member Profiles',
      introHeading: 'About almond progress',
      introBody:
        'Almond Poomsuwan Suwansatit and Progress Passawish Thamasungkeeti are GMMTV actors admired for their warmth, sincerity, and natural artistic chemistry on screen and stage.',
      birthDate: 'Date of Birth',
      affiliation: 'Affiliation',
      debut: 'Debut Year',
      interests: 'Interests',
      facts: 'Interesting Facts',
      socials: 'Verified Socials',
      selectedWorks: 'Selected Works',
      mascotSection: 'Mascot Information',
    },
    schedule: {
      title: 'Schedule & Calendar',
      subtitle: 'Follow upcoming appearances, filter by category, and copy verified event hashtags.',
      monthView: 'Monthly',
      weekView: 'Weekly',
      agendaView: 'Agenda',
      searchPlaceholder: 'Search events or venues...',
      allCategories: 'All Categories',
      confirmed: 'Confirmed',
      tentative: 'Tentative',
      selectedDateEvents: 'Events on Selected Date',
      noEventsOnDate: 'No scheduled activities on this date.',
      selectPrompt: 'Select any highlighted date or event card to inspect full details and hashtags.',
      venue: 'Venue',
      time: 'Time',
      source: 'Source Link',
      hashtagHub: 'Hashtag & Keyword Hub',
      hashtagHubSubtitle: 'Search historical hashtags, copy individual tags, or copy an entire event set.',
      searchHashtags: 'Search hashtags or keywords...',
      copyTag: 'Copy',
      copyAll: 'Copy All Hashtags',
      copyKeywords: 'Copy Keywords',
      copied: 'Copied',
      hashtagsLabel: 'Hashtags',
      keywordsLabel: 'Keywords',
    },
    achievements: {
      title: 'Achievements & Portfolio',
      subtitle: 'An organized archive of series, films, music, television appearances, and awards.',
      allCategories: 'All',
      allYears: 'All Years',
      searchPlaceholder: 'Search works or descriptions...',
      gridView: 'Grid View',
      timelineView: 'Timeline',
      galleryTab: 'Photo Gallery',
      referenceLink: 'External Reference',
      close: 'Close',
      empty: 'No achievements match your current filter.',
    },
    songs: {
      homeHeading: 'Songs & Music',
      homeSubtitle: 'Official OST tracks, duets, and special music releases by Almond & Progress.',
      viewAllSongs: 'View All Songs',
      pageTitle: 'Songs & Music',
      pageSubtitle: 'Listen to official soundtracks, duet releases, and special music moments by Almond & Progress.',
      searchPlaceholder: 'Search song title, artist, or series...',
      listenWatch: 'Listen / Watch',
      watchYouTube: 'YouTube',
      listenSpotify: 'Spotify',
      listenApple: 'Apple Music',
      lyricsNotes: 'About This Song & Notes',
      empty: 'No songs published yet.',
    },
    fanMeeting: {
      title: 'Fan Meeting Information',
      overview: 'Event Overview',
      dateLabel: 'Event Date',
      timeLabel: 'Show Time',
      venueLabel: 'Venue',
      addressLabel: 'Address',
      ticketHeading: 'Ticket & Live Stream Information',
      announcementsHeading: 'Official Announcements',
      venueInfoHeading: 'Venue & Directions',
      openGoogleMaps: 'Open in Google Maps',
      transportHeading: 'Transportation Guide',
      seatingHeading: 'Interactive Venue & Seating Reference',
      view3D: '3D Venue View',
      view2D: '2D Plan View',
      viewOfficial: 'Official Chart',
      resetCamera: 'Reset Camera',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      rotateLeft: 'Rotate Left',
      rotateRight: 'Rotate Right',
      hideControls: 'Hide Controls',
      showControls: 'Show Controls',
      selectSectionHint: 'Tap any seating zone (A1–E4) in 3D or 2D to view pricing and stage sightline.',
      selectedZone: 'Selected Zone',
      unofficialBadge: 'Interactive Fanbase Map (Based on Official Layout)',
      noTicketSaleNote: 'Information hub only — tickets sold via ThaiTicketMajor.',
      stageLabel: 'STAGE',
      controlLabel: 'CONTROL',
      pricingLabel: 'PRICING',
      grandstandLeft: '↗ GRANDSTAND SEAT (E1–E2)',
      grandstandRight: 'GRANDSTAND SEAT (E3–E4) ↖',
      previewUnavailableTitle: '3D Preview Unavailable',
      previewUnavailableBody: 'Please switch to the 2D Plan View tab above to explore all seating sections.',
    },
    footer: {
      navigation: 'Navigation',
      socials: 'Follow almond progress',
      contact: 'Contact',
      independentNote: 'Independent Fanbase Website',
    },
    common: {
      loading: 'Loading latest updates...',
      error: 'Unable to load content right now. Please try again.',
      retry: 'Retry',
      close: 'Close',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      preview: 'Preview',
      publish: 'Publish',
      unpublish: 'Unpublish',
      published: 'Published',
      draft: 'Draft',
      noResults: 'No matching entries found.',
    },
    categories: {
      almond: 'Almond',
      progress: 'Progress',
      almondProgress: 'AlmondProgress',
      pompon: 'PONPON',
      series: 'Series',
      movies: 'Movies',
      varietyShow: 'Variety Show',
      awards: 'Awards',
      behindTheScenes: 'Behind the Scenes & Reaction',
    },
  },
  th: {
    nav: {
      home: 'หน้าแรก',
      profile: 'ประวัติสมาชิก',
      schedule: 'ตารางงาน',
      achievements: 'ผลงานและรางวัล',
      songs: 'เพลง',
      fanMeeting: 'แฟนมีตติ้ง',
      admin: 'ระบบจัดการแอดมิน',
      openMenu: 'เปิดเมนูนำทาง',
      closeMenu: 'ปิดเมนูนำทาง',
      mobileHome: 'หน้าแรก',
      mobileProfile: 'ประวัติ',
      mobileSchedule: 'ตารางงาน',
      mobileAchievements: 'ผลงาน',
      mobileFanMeeting: 'แฟนมีต',
    },
    hero: {
      exploreProfile: 'ดูประวัติสมาชิก',
      latestUpdates: 'อัปเดตล่าสุด',
      listenSongs: 'เพลงของทั้งคู่',
    },
    home: {
      upcomingSchedule: 'ตารางงานที่กำลังจะมาถึง',
      upcomingSubtitle: 'กิจกรรมที่ยืนยันแล้วและกำหนดการเบื้องต้นของอัลมอนด์และโปรเกรส',
      viewAllSchedule: 'ดูตารางงานทั้งหมด',
      viewDetails: 'ดูรายละเอียด',
      countdownLabel: 'นับถอยหลังสู่งานสำคัญ',
      days: 'วัน',
      hours: 'ชั่วโมง',
      minutes: 'นาที',
      seconds: 'วินาที',
      latestUpdates: 'ข่าวสารและประกาศล่าสุด',
      latestSubtitle: 'ประกาศจากผู้จัดงาน อัปเดตกิจกรรม และเรื่องราวจากคอมมูนิตี้',
      originalSource: 'ลิงก์ต้นทาง',
      featuredAchievements: 'ผลงานและความสำเร็จเด่น',
      achievementsSubtitle: 'คัดสรรซีรีส์ เพลง การแสดงสด และรางวัลสำคัญที่ผ่านมา',
      viewAll: 'ดูทั้งหมด',
      ponPonTitle: 'มุมปอนปอน (Pon Pon)',
      ponPonLink: 'ทำความรู้จักปอนปอน',
      previewNotice: 'โหมดพรีวิวระบบฐานข้อมูลจำลองในเครื่อง',
    },
    profile: {
      title: 'ประวัติสมาชิก',
      introHeading: 'ทำความรู้จัก almond progress',
      introBody:
        'อัลมอนด์ ภูมิสุวรรณ สุวรรณสถิตย์ และ โปรเกรส ภาสวิชญ์ ธรรมสังคีติ นักแสดงสังกัด GMMTV ที่เป็นที่รักด้วยความอบอุ่น จริงใจ และเคมีที่ลงตัวทั้งหน้าจอและบนเวที',
      birthDate: 'วันเกิด',
      affiliation: 'สังกัด',
      debut: 'ปีที่เริ่มผลงาน',
      interests: 'ความสนใจ',
      facts: 'เกร็ดน่ารู้',
      socials: 'ช่องทางโซเชียลมีเดีย',
      selectedWorks: 'ผลงานเด่น',
      mascotSection: 'ข้อมูลมาสคอตประจำบ้าน',
    },
    schedule: {
      title: 'ตารางงานและปฏิทิน',
      subtitle: 'ติดตามกิจกรรมที่กำลังจะมาถึง กรองตามหมวดหมู่ และคัดลอกแฮชแท็กงานได้อย่างรวดเร็ว',
      monthView: 'รายเดือน',
      weekView: 'รายสัปดาห์',
      agendaView: 'รายการ',
      searchPlaceholder: 'ค้นหาชื่องานหรือสถานที่...',
      allCategories: 'ทุกหมวดหมู่',
      confirmed: 'ยืนยันแล้ว',
      tentative: 'รอการยืนยัน',
      selectedDateEvents: 'กิจกรรมในวันที่เลือก',
      noEventsOnDate: 'ไม่มีตารางงานในวันที่เลือก',
      selectPrompt: 'คลิกวันที่ที่มีไฮไลต์หรือการ์ดกิจกรรมเพื่อดูรายละเอียดและแฮชแท็กทั้งหมด',
      venue: 'สถานที่',
      time: 'เวลา',
      source: 'แหล่งข้อมูลอ้างอิง',
      hashtagHub: 'คลังแฮชแท็กและคีย์เวิร์ด',
      hashtagHubSubtitle: 'ค้นหาแฮชแท็กย้อนหลัง คัดลอกทีละแท็ก หรือคัดลอกทั้งชุดสำหรับแต่ละงาน',
      searchHashtags: 'ค้นหาแฮชแท็กหรือคีย์เวิร์ด...',
      copyTag: 'คัดลอก',
      copyAll: 'คัดลอกแฮชแท็กทั้งหมด',
      copyKeywords: 'คัดลอกคีย์เวิร์ด',
      copied: 'คัดลอกแล้ว',
      hashtagsLabel: 'แฮชแท็ก',
      keywordsLabel: 'คีย์เวิร์ด',
    },
    achievements: {
      title: 'ผลงานและคลังความสำเร็จ',
      subtitle: 'รวบรวมผลงานซีรีส์ ภาพยนตร์ เพลง รายการโทรทัศน์ การแสดง และรางวัลสำคัญ',
      allCategories: 'ทั้งหมด',
      allYears: 'ทุกปี',
      searchPlaceholder: 'ค้นหาชื่อผลงานหรือคำอธิบาย...',
      gridView: 'มุมมองกริด',
      timelineView: 'ไทม์ไลน์',
      galleryTab: 'แกลเลอรีภาพ',
      referenceLink: 'ลิงก์อ้างอิงภายนอก',
      close: 'ปิด',
      empty: 'ไม่พบผลงานที่ตรงกับเงื่อนไขการค้นหา',
    },
    songs: {
      homeHeading: 'เพลงของอัลมอนด์ & โปรเกรส',
      homeSubtitle: 'รวมเพลงประกอบซีรีส์ เพลงร้องคู่ และผลงานเพลงพิเศษของทั้งคู่',
      viewAllSongs: 'ดูหน้าเพลงทั้งหมด',
      pageTitle: 'คลังเพลงของอัลมอนด์ & โปรเกรส',
      pageSubtitle: 'รับฟังเพลงประกอบซีรีส์ เพลงคู่ และซิงเกิลพิเศษของอัลมอนด์และโปรเกรส',
      searchPlaceholder: 'ค้นหาชื่อเพลง ศิลปิน หรือซีรีส์...',
      listenWatch: 'ฟังเพลง / ชมวิดีโอ',
      watchYouTube: 'YouTube',
      listenSpotify: 'Spotify',
      listenApple: 'Apple Music',
      lyricsNotes: 'รายละเอียดและเรื่องราวของเพลง',
      empty: 'ยังไม่มีรายการเพลงที่เผยแพร่',
    },
    fanMeeting: {
      title: 'ข้อมูลงานแฟนมีตติ้ง',
      overview: 'ภาพรวมงาน',
      dateLabel: 'วันจัดงาน',
      timeLabel: 'เวลาแสดง',
      venueLabel: 'สถานที่จัดงาน',
      addressLabel: 'ที่อยู่',
      ticketHeading: 'ข้อมูลบัตรและการรับชมสด',
      announcementsHeading: 'ประกาศอย่างเป็นทางการ',
      venueInfoHeading: 'ข้อมูลสถานที่และการเดินทาง',
      openGoogleMaps: 'เปิดใน Google Maps',
      transportHeading: 'คำแนะนำการเดินทาง',
      seatingHeading: 'แบบจำลองผังที่นั่ง 3 มิติ และ 2 มิติ',
      view3D: 'มุมมอง 3 มิติ',
      view2D: 'ผัง 2 มิติ',
      viewOfficial: 'รูปผังต้นฉบับ',
      resetCamera: 'รีเซ็ตมุมกล้อง',
      zoomIn: 'ซูมเข้า',
      zoomOut: 'ซูมออก',
      rotateLeft: 'หมุนซ้าย',
      rotateRight: 'หมุนขวา',
      hideControls: 'ซ่อนแถบควบคุม',
      showControls: 'แสดงแถบควบคุม',
      selectSectionHint: 'แตะเลือกโซนที่นั่ง (A1–E4) ในผัง 3 มิติ หรือ 2 มิติ เพื่อดูราคาบัตรและมุมมองเวที',
      selectedZone: 'โซนที่เลือก',
      unofficialBadge: 'ผังจำลองแบบโต้ตอบ (อ้างอิงตามผังงานจริง)',
      noTicketSaleNote: 'หน้าข้อมูลเท่านั้น — จำหน่ายบัตรผ่านทาง ThaiTicketMajor',
      stageLabel: 'STAGE',
      controlLabel: 'CONTROL',
      pricingLabel: 'PRICING',
      grandstandLeft: '↗ GRANDSTAND SEAT (E1–E2)',
      grandstandRight: 'GRANDSTAND SEAT (E3–E4) ↖',
      previewUnavailableTitle: 'ไม่สามารถแสดงมุมมอง 3 มิติได้ชั่วคราว',
      previewUnavailableBody: 'กรุณาสลับไปที่แท็บ ผัง 2 มิติ ด้านบนเพื่อดูโซนที่นั่งทั้งหมด',
    },
    footer: {
      navigation: 'เมนูหลัก',
      socials: 'ช่องทางการติดตาม almond progress',
      contact: 'ติดต่อ',
      independentNote: 'เว็บไซต์โดยกลุ่มแฟนคลับอย่างอิสระ',
    },
    common: {
      loading: 'กำลังโหลดข้อมูล...',
      error: 'ไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      retry: 'ลองใหม่',
      close: 'ปิด',
      save: 'บันทึก',
      cancel: 'ยกเลิก',
      delete: 'ลบ',
      edit: 'แก้ไข',
      preview: 'ดูตัวอย่าง',
      publish: 'เผยแพร่',
      unpublish: 'ซ่อนเป็นฉบับร่าง',
      published: 'เผยแพร่แล้ว',
      draft: 'ฉบับร่าง',
      noResults: 'ไม่พบข้อมูลที่ต้องการ',
    },
    categories: {
      almond: 'Almond',
      progress: 'Progress',
      almondProgress: 'AlmondProgress',
      pompon: 'PONPON',
      series: 'Series',
      movies: 'Movies',
      varietyShow: 'Variety Show',
      awards: 'Awards',
      behindTheScenes: 'Behind the Scenes & Reaction',
    },
  },
} as const;

const SECTION_GROUP_LABELS: Record<keyof (typeof STATIC_TRANSLATIONS)['en'], string> = {
  nav: 'Navbar & Menu',
  hero: 'Home Hero',
  home: 'Home Sections',
  profile: 'Profile Page',
  schedule: 'Schedule Page',
  achievements: 'Achievements Page',
  songs: 'Songs & Music',
  fanMeeting: 'Fan Meeting Page',
  footer: 'Footer',
  common: 'Common UI',
  categories: 'Categories',
};

export const DEFAULT_TRANSLATION_ENTRIES: TranslationEntry[] = [
  {
    id: 'tr-1',
    key: 'hero.badge',
    en: 'Official Thai & International Fanbase Hub',
    th: 'ศูนย์รวมข้อมูลแฟนคลับอย่างเป็นทางการ (ไทย-อังกฤษ)',
    group: 'Home Hero',
  },
  {
    id: 'tr-2',
    key: 'countdown.heading',
    en: 'Next Featured Milestone',
    th: 'นับถอยหลังสู่งานสำคัญถัดไป',
    group: 'Home Sections',
  },
  ...(Object.keys(STATIC_TRANSLATIONS.en) as Array<keyof (typeof STATIC_TRANSLATIONS)['en']>).flatMap(
    (section) => {
      const enObj = STATIC_TRANSLATIONS.en[section] as Record<string, string>;
      const thObj = STATIC_TRANSLATIONS.th[section] as Record<string, string>;
      const group = SECTION_GROUP_LABELS[section];
      return Object.keys(enObj).map((subKey) => {
        const key = `${section}.${subKey}`;
        return {
          id: `tr-${key.replace(/\./g, '-')}`,
          key,
          en: enObj[subKey],
          th: thObj[subKey] ?? enObj[subKey],
          group,
        };
      });
    }
  ),
];

export type ResolvedSiteTexts = {
  [S in keyof (typeof STATIC_TRANSLATIONS)['en']]: {
    [K in keyof (typeof STATIC_TRANSLATIONS)['en'][S]]: string;
  };
};

export function getSiteTexts(entries: TranslationEntry[], lang: Language): ResolvedSiteTexts {
  const base = STATIC_TRANSLATIONS[lang];
  const result = {} as Record<string, Record<string, string>>;
  for (const section of Object.keys(base) as Array<keyof typeof base>) {
    const sectionObj = base[section] as Record<string, string>;
    const resolvedSection: Record<string, string> = {};
    for (const subKey of Object.keys(sectionObj)) {
      resolvedSection[subKey] = getTranslationOverride(
        entries,
        `${section}.${subKey}`,
        lang,
        sectionObj[subKey]
      );
    }
    result[section] = resolvedSection;
  }
  return result as ResolvedSiteTexts;
}

export function formatLocalizedDate(
  isoDate: string,
  lang: Language,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  const dateObj =
    parts.length === 3
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(isoDate);
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', options).format(dateObj);
}

export function formatLocalizedWeekdayDate(isoDate: string, lang: Language): string {
  return formatLocalizedDate(isoDate, lang, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getTranslationOverride(
  entries: TranslationEntry[],
  key: string,
  lang: Language,
  fallback: string
): string {
  const found = entries.find((entry) => entry.key === key);
  if (!found) return fallback;
  return lang === 'th' ? found.th || fallback : found.en || fallback;
}

export function normalizeScheduleCategory(category: string): ScheduleCategory {
  if (category === 'Almond' || category === 'Progress' || category === 'AlmondProgress' || category === 'PONPON') {
    return category;
  }
  const lower = (category || '').trim().toLowerCase();
  if (lower === 'almond') return 'Almond';
  if (lower === 'progress') return 'Progress';
  if (lower === 'pompon' || lower === 'ponpon' || lower === 'pon pon') return 'PONPON';
  return 'AlmondProgress';
}

export function normalizeAchievementCategory(category: string): AchievementCategory {
  if (
    category === 'Series' ||
    category === 'Movies' ||
    category === 'Variety Show' ||
    category === 'Awards' ||
    category === 'Behind the Scenes & Reaction'
  ) {
    return category;
  }
  const lower = (category || '').trim().toLowerCase();
  if (lower === 'television shows' || lower === 'variety show' || lower === 'tv & variety') {
    return 'Variety Show';
  }
  if (lower === 'special projects' || lower === 'behind the scenes & reaction') {
    return 'Behind the Scenes & Reaction';
  }
  if (lower === 'movies') return 'Movies';
  if (lower === 'awards') return 'Awards';
  return 'Series';
}

export function getCategoryLabel(texts: ResolvedSiteTexts, category: string): string {
  const map: Record<string, string> = {
    Almond: texts.categories.almond,
    Progress: texts.categories.progress,
    AlmondProgress: texts.categories.almondProgress,
    PONPON: texts.categories.pompon,
    Pompon: texts.categories.pompon,
    'Fan Meeting': texts.categories.almondProgress,
    'Live Event': texts.categories.almondProgress,
    'TV & Variety': texts.categories.almondProgress,
    'Brand Appearance': texts.categories.almondProgress,
    Release: texts.categories.almondProgress,
    Livestream: texts.categories.almondProgress,
    Series: texts.categories.series,
    Movies: texts.categories.movies,
    'Variety Show': texts.categories.varietyShow,
    'Television Shows': texts.categories.varietyShow,
    Awards: texts.categories.awards,
    'Behind the Scenes & Reaction': texts.categories.behindTheScenes,
    'Special Projects': texts.categories.behindTheScenes,
  };
  return map[category] || category;
}
