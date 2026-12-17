import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, ExternalLink, MapPin, Music, Play, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  formatLocalizedDate,
  formatLocalizedWeekdayDate,
  getCategoryLabel,
  getSiteTexts,
  getTranslationOverride,
} from '../i18n/translations';
import { SafeImage } from '../components/SafeImage';
import { SongArtwork, SongPlayerModal } from '../components/SongPlayerModal';
import { isSafeUrl } from '../services/cmsService';
import type { Language, NewsItem, ScheduleItem, SongItem } from '../types/cms';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(eventDate: string, startTime: string): CountdownParts | null {
  if (!eventDate) return null;
  const timeStr = startTime && /^\d{2}:\d{2}$/.test(startTime) ? `${startTime}:00` : '00:00:00';
  // Bangkok UTC+7 local time target
  const targetMs = new Date(`${eventDate}T${timeStr}+07:00`).getTime();
  if (Number.isNaN(targetMs)) return null;
  const diff = targetMs - Date.now();
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function HomePage({ lang }: { lang: Language }) {
  const { cms } = useAppContext();
  const t = getSiteTexts(cms.translations, lang);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedSong, setSelectedSong] = useState<SongItem | null>(null);

  const ponPonProfile = useMemo(
    () => cms.profiles.find((p) => p.roleType === 'mascot') || cms.profiles[2],
    [cms.profiles]
  );

  // Upcoming 3-4 activities sorted ascending by date
  const upcomingSchedules = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const future = cms.schedules
      .filter((s) => s.eventDate >= todayIso)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
    return (future.length > 0 ? future : cms.schedules).slice(0, 4);
  }, [cms.schedules]);

  // Nearest upcoming featured event for Section C countdown (prefer featured schedule or featured fan meeting)
  const featuredCountdownTarget = useMemo(() => {
    const nowMs = Date.now();
    const candidates: {
      title: string;
      eventDate: string;
      startTime: string;
      location: string;
      linkTo: string;
    }[] = [];

    cms.schedules
      .filter((s) => s.isFeaturedCountdown)
      .forEach((s) => {
        candidates.push({
          title: s.title[lang],
          eventDate: s.eventDate,
          startTime: s.startTime,
          location: s.venue[lang],
          linkTo: `/${lang}/schedule?date=${s.eventDate}`,
        });
      });

    cms.events
      .filter((e) => e.isFeatured)
      .forEach((e) => {
        const venue = cms.venues.find((v) => v.id === e.venueId);
        candidates.push({
          title: e.title[lang],
          eventDate: e.eventDate,
          startTime: e.startTime,
          location: venue ? venue.name[lang] : 'Bangkok / Nonthaburi',
          linkTo: `/${lang}/fan-meeting`,
        });
      });

    const upcoming = candidates
      .map((c) => ({
        ...c,
        ms: new Date(`${c.eventDate}T${c.startTime || '00:00'}:00+07:00`).getTime(),
      }))
      .filter((c) => !Number.isNaN(c.ms) && c.ms > nowMs)
      .sort((a, b) => a.ms - b.ms);

    return upcoming[0] || null;
  }, [cms.events, cms.schedules, cms.venues, lang]);

  const [countdown, setCountdown] = useState<CountdownParts | null>(() =>
    featuredCountdownTarget
      ? computeCountdown(featuredCountdownTarget.eventDate, featuredCountdownTarget.startTime)
      : null
  );

  useEffect(() => {
    if (!featuredCountdownTarget) {
      setCountdown(null);
      return;
    }
    const update = () => {
      setCountdown(
        computeCountdown(featuredCountdownTarget.eventDate, featuredCountdownTarget.startTime)
      );
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [featuredCountdownTarget]);

  const featuredAchievements = useMemo(() => {
    const picked = cms.achievements.filter((a) => a.featured);
    return (picked.length > 0 ? picked : cms.achievements).slice(0, 3);
  }, [cms.achievements]);

  const latestNews = useMemo(() => cms.news.slice(0, 3), [cms.news]);

  const homeSongs = useMemo(() => {
    const list = cms.songs || [];
    const featured = list.filter((s) => s.featuredOnHome);
    return (featured.length > 0 ? featured : list).slice(0, 3);
  }, [cms.songs]);

  const heroBadge = getTranslationOverride(
    cms.translations,
    'hero.badge',
    lang,
    cms.settings.fanbaseIdentity[lang]
  );

  const countdownHeading = getTranslationOverride(
    cms.translations,
    'countdown.heading',
    lang,
    t.home.countdownLabel
  );

  return (
    <div className="space-y-20 sm:space-y-24 pb-8">
      {/* SECTION A: HERO BANNER */}
      <section className="pt-8 sm:pt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-3xl overflow-hidden shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <p className="text-xs font-semibold text-[#4E89B4]">{heroBadge}</p>
                  <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#24435A] leading-[1.12] break-words">
                    {cms.settings.brandName || 'ALMONDPROGRESS'}
                  </h1>
                  <p className="text-lg sm:text-xl font-medium text-[#4A8F79]">
                    {cms.settings.tagline[lang]}
                  </p>
                  <p className="text-sm sm:text-base text-[#6C869B] leading-relaxed max-w-xl">
                    {cms.settings.heroWelcome[lang]}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    to={`/${lang}/profile`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] sm:min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-sm font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-xs"
                  >
                    <span>{t.hero.exploreProfile}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#latest-updates"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] sm:min-h-[44px] rounded-xl bg-[#EAF8F2] border border-[#C6EDD9] text-[#24435A] text-sm font-medium hover:bg-[#D5F3E5] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                  >
                    <span>{t.hero.latestUpdates}</span>
                  </a>
                  <Link
                    to={`/${lang}/songs`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] sm:min-h-[44px] rounded-xl bg-[#EAF5FF] border border-[#CBE6FA] text-[#24435A] text-sm font-medium hover:bg-[#DCEEFF] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                  >
                    <Music className="w-4 h-4 text-[#4E89B4]" aria-hidden="true" />
                    <span>{t.hero.listenSongs}</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 relative bg-gradient-to-br from-[#E6F3FF] to-[#E4F7EE] p-3 sm:p-4 lg:py-4 lg:pr-4 lg:pl-0">
                <div className="relative rounded-2xl overflow-hidden border border-[#CBE6FA]">
                  <SafeImage
                    src={cms.settings.heroImage}
                    alt="almond progress promotional portrait"
                    className="w-full h-auto block"
                    fallbackTitle="almond progress"
                  />
                  {ponPonProfile && (
                    <Link
                      to={`/${lang}/profile#pon-pon`}
                      className="hidden sm:flex items-center gap-3 absolute bottom-4 right-4 bg-[#FFFFFF]/95 border border-[#C6EDD9] rounded-2xl p-2 pr-4 shadow-sm hover:border-[#66A4D4] active:scale-[0.98] transition-all"
                    >
                      <SafeImage
                        src={ponPonProfile.photoUrl}
                        alt={ponPonProfile.nickname[lang]}
                        className="w-11 h-auto rounded-xl bg-[#EEF8F5]"
                      />
                      <div className="text-left">
                        <div className="text-xs font-semibold text-[#24435A]">
                          {ponPonProfile.nickname[lang]}
                        </div>
                        <div className="text-[11px] text-[#4A8F79]">
                          {t.home.ponPonLink}
                        </div>
                      </div>
                    </Link>
                  )}
                </div>
                {ponPonProfile && (
                  <Link
                    to={`/${lang}/profile#pon-pon`}
                    className="sm:hidden mt-3 flex items-center justify-between gap-3 bg-[#FFFFFF] border border-[#C6EDD9] rounded-2xl p-2.5 pr-4 shadow-xs active:scale-[0.98] transition-all min-h-[56px]"
                  >
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={ponPonProfile.photoUrl}
                        alt={ponPonProfile.nickname[lang]}
                        className="w-11 h-auto rounded-xl bg-[#EEF8F5] shrink-0"
                      />
                      <div className="text-left">
                        <div className="text-xs font-semibold text-[#24435A]">
                          {ponPonProfile.nickname[lang]}
                        </div>
                        <div className="text-[11px] text-[#4A8F79]">
                          {t.home.ponPonLink}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5D8FB5] shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: UPCOMING SCHEDULE */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#34495E]">
              {t.home.upcomingSchedule}
            </h2>
            <p className="text-sm text-[#8294A5]">{t.home.upcomingSubtitle}</p>
          </div>
          <Link
            to={`/${lang}/schedule`}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FFFFFF] border border-[#DCEEFF] text-sm font-medium text-[#34495E] hover:border-[#7897B2] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{t.home.viewAllSchedule}</span>
            <ArrowRight className="w-4 h-4 text-[#7897B2]" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {upcomingSchedules.map((item) => (
            <article
              key={item.id}
              className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-[#7897B2]/60 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#7897B2] font-medium">
                  <span>{getCategoryLabel(t, item.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {item.confirmation === 'confirmed'
                      ? t.schedule.confirmed
                      : t.schedule.tentative}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#34495E] leading-snug">
                  {item.title[lang]}
                </h3>
                <div className="space-y-1.5 text-xs text-[#8294A5]">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#7897B2] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {formatLocalizedDate(item.eventDate, lang)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#7897B2] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {item.startTime} – {item.endTime}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="w-3.5 h-3.5 text-[#7897B2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="line-clamp-2">{item.venue[lang]}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSchedule(item)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-xs font-semibold text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all cursor-pointer self-start"
              >
                <span>{t.home.viewDetails}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#7897B2]" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION C: NEXT EVENT COUNTDOWN (hidden automatically when no upcoming featured event) */}
      {featuredCountdownTarget && countdown && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-[#D6ECFF]/80 via-[#F8FCFF] to-[#D5F3E5]/80 border border-[#BCE0F8] rounded-3xl p-8 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3">
                <p className="text-xs font-semibold text-[#4A8F79]">{countdownHeading}</p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#24435A]">
                  {featuredCountdownTarget.title}
                </h2>
                <div className="space-y-1 text-sm text-[#6C869B]">
                  <p>{formatLocalizedWeekdayDate(featuredCountdownTarget.eventDate, lang)}</p>
                  <p>{featuredCountdownTarget.location}</p>
                </div>
                <div className="pt-2">
                  <Link
                    to={featuredCountdownTarget.linkTo}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#FFFFFF] border border-[#CBE6FA] text-sm font-medium text-[#24435A] hover:border-[#66A4D4] active:scale-[0.98] transition-all"
                  >
                    <span>{t.home.viewDetails}</span>
                    <ArrowRight className="w-4 h-4 text-[#7897B2]" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-4 gap-3 sm:gap-4">
                {[
                  { value: countdown.days, label: t.home.days },
                  { value: countdown.hours, label: t.home.hours },
                  { value: countdown.minutes, label: t.home.minutes },
                  { value: countdown.seconds, label: t.home.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl py-5 px-2 text-center"
                  >
                    <div className="text-2xl sm:text-4xl font-semibold font-mono tabular-nums text-[#34495E]">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="text-xs text-[#8294A5] mt-1">{unit.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION C-2: DUO SONGS & MUSIC */}
      <section id="songs-section" className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#24435A]">
              {t.songs.homeHeading}
            </h2>
            <p className="text-sm text-[#6C869B]">{t.songs.homeSubtitle}</p>
          </div>
          <Link
            to={`/${lang}/songs`}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FFFFFF] border border-[#CBE6FA] text-sm font-medium text-[#24435A] hover:border-[#66A4D4] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{t.songs.viewAllSongs}</span>
            <ArrowRight className="w-4 h-4 text-[#5D8FB5]" aria-hidden="true" />
          </Link>
        </div>

        {homeSongs.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-8 text-center text-sm text-[#6C869B]">
            {t.songs.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {homeSongs.map((song) => (
              <article
                key={song.id}
                className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#66A4D4] transition-colors shadow-xs"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedSong(song)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <SongArtwork song={song} lang={lang} />
                  </button>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#5D8FB5] font-medium">
                      <span>{song.projectLabel[lang]}</span>
                      {song.releaseYear && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{song.releaseYear}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-[#24435A] leading-snug">
                      {song.title[lang]}
                    </h3>
                    <p className="text-xs font-medium text-[#4A8F79]">{song.artist[lang]}</p>
                    {song.note[lang] && (
                      <p className="text-sm text-[#6C869B] leading-relaxed line-clamp-2">
                        {song.note[lang]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 flex flex-wrap items-center gap-2 border-t border-[#F0F7FC]">
                  <button
                    type="button"
                    onClick={() => setSelectedSong(song)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-xs font-semibold text-[#1D3E53] hover:from-[#B9DCFE] hover:to-[#BCECD7] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.songs.listenWatch}</span>
                  </button>
                  {isSafeUrl(song.spotifyUrl) && (
                    <a
                      href={song.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-[#EAF8F0] border border-[#C6EDD9] text-xs font-medium text-[#24435A] hover:bg-[#D5F3E5] active:scale-[0.98] transition-all"
                    >
                      <span>{t.songs.listenSpotify}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION D: LATEST UPDATES */}
      <section id="latest-updates" className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="space-y-1.5 mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#34495E]">
            {t.home.latestUpdates}
          </h2>
          <p className="text-sm text-[#8294A5]">{t.home.latestSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {latestNews.map((article) => (
            <article
              key={article.id}
              className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="bg-[#F5F9FC] overflow-hidden">
                  <SafeImage
                    src={article.coverImage}
                    alt={article.title[lang]}
                    className="w-full h-auto block"
                    fallbackTitle={article.title[lang]}
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#8294A5]">
                    <span className="font-medium text-[#7897B2]">{article.category[lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatLocalizedDate(article.publishedAt, lang)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#34495E] leading-snug">
                    {article.title[lang]}
                  </h3>
                  <p className="text-sm text-[#8294A5] leading-relaxed line-clamp-3">
                    {article.summary[lang]}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F5F9FC]">
                <button
                  type="button"
                  onClick={() => setSelectedNews(article)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-xs font-semibold text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>{t.home.viewDetails}</span>
                </button>
                {isSafeUrl(article.sourceUrl) && (
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-[#DCEEFF] text-xs font-medium text-[#7897B2] hover:text-[#34495E] hover:bg-[#F5F9FC] active:scale-[0.98] transition-all"
                  >
                    <span>{t.home.originalSource}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION E: FEATURED ACHIEVEMENTS */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#34495E]">
              {t.home.featuredAchievements}
            </h2>
            <p className="text-sm text-[#8294A5]">{t.home.achievementsSubtitle}</p>
          </div>
          <Link
            to={`/${lang}/achievements`}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FFFFFF] border border-[#DCEEFF] text-sm font-medium text-[#34495E] hover:border-[#7897B2] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="w-4 h-4 text-[#7897B2]" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {featuredAchievements.map((ach) => (
            <Link
              key={ach.id}
              to={`/${lang}/achievements?item=${encodeURIComponent(ach.id)}`}
              className="group bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl overflow-hidden flex flex-col hover:border-[#7897B2]/60 transition-colors"
            >
              <div className="bg-[#F5F9FC] overflow-hidden">
                <SafeImage
                  src={ach.coverImage}
                  alt={ach.title[lang]}
                  className="w-full h-auto block group-hover:scale-[1.02] transition-transform duration-200"
                  fallbackTitle={ach.title[lang]}
                />
              </div>
              <div className="p-6 space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-[#8294A5]">
                  <span className="font-medium text-[#7897B2]">{getCategoryLabel(t, ach.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{ach.year}</span>
                </div>
                <h3 className="text-base font-semibold text-[#34495E] leading-snug">
                  {ach.title[lang]}
                </h3>
                <p className="text-sm text-[#8294A5] leading-relaxed line-clamp-2">
                  {ach.description[lang]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION F: PON PON CORNER */}
      {ponPonProfile && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="bg-[#FFFFFF] border border-[#DDF3E9] rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="w-36 sm:w-44 rounded-2xl overflow-hidden bg-[#F5F9FC] shrink-0 border border-[#DCEEFF]">
              <SafeImage
                src={ponPonProfile.photoUrl}
                alt={ponPonProfile.fullName[lang]}
                className="w-full h-auto block"
                fallbackTitle="Pon Pon"
              />
            </div>
            <div className="flex-1 space-y-3 text-center md:text-left">
              <p className="text-xs font-semibold text-[#7897B2]">{t.home.ponPonTitle}</p>
              <h2 className="text-2xl font-semibold text-[#34495E]">
                {ponPonProfile.nickname[lang]}
              </h2>
              <p className="text-sm text-[#8294A5] leading-relaxed max-w-2xl">
                {cms.settings.ponPonCornerMessage[lang]}
              </p>
              <div className="pt-2">
                <Link
                  to={`/${lang}/profile#pon-pon`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#DDF3E9]/70 border border-[#DDF3E9] text-sm font-medium text-[#34495E] hover:bg-[#DDF3E9] active:scale-[0.98] transition-all"
                >
                  <span>{t.home.ponPonLink}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Schedule Detail Modal */}
      {selectedSchedule && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#34495E]/40 flex items-center justify-center p-4"
          onClick={() => setSelectedSchedule(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#7897B2] font-medium">
                  <span>{getCategoryLabel(t, selectedSchedule.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {selectedSchedule.confirmation === 'confirmed'
                      ? t.schedule.confirmed
                      : t.schedule.tentative}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-[#34495E]">
                  {selectedSchedule.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSchedule(null)}
                aria-label={t.common.close}
                className="w-11 h-11 shrink-0 rounded-xl border border-[#DCEEFF] bg-[#F5F9FC] flex items-center justify-center text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.96] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm text-[#8294A5]">
              <p>
                <strong className="text-[#34495E] font-medium">{t.schedule.time}: </strong>
                {formatLocalizedWeekdayDate(selectedSchedule.eventDate, lang)} ·{' '}
                {selectedSchedule.startTime} – {selectedSchedule.endTime}
              </p>
              <p>
                <strong className="text-[#34495E] font-medium">{t.schedule.venue}: </strong>
                {selectedSchedule.venue[lang]}
              </p>
            </div>

            <p className="text-sm text-[#34495E] leading-relaxed">
              {selectedSchedule.description[lang]}
            </p>

            {selectedSchedule.hashtags.length > 0 && (
              <div className="text-xs text-[#7897B2] flex flex-wrap gap-x-3 gap-y-1">
                {selectedSchedule.hashtags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#DCEEFF] flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/${lang}/schedule?date=${selectedSchedule.eventDate}`}
                className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-sm font-medium text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all"
              >
                {t.home.viewAllSchedule}
              </Link>
              {isSafeUrl(selectedSchedule.sourceUrl) && (
                <a
                  href={selectedSchedule.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-sm font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] active:scale-[0.98] transition-all"
                >
                  <span>{t.schedule.source}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* News Detail Modal */}
      {selectedNews && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#34495E]/40 flex items-center justify-center p-4"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl max-w-xl w-full overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#F5F9FC] relative">
              <SafeImage
                src={selectedNews.coverImage}
                alt={selectedNews.title[lang]}
                className="w-full h-auto block"
                fallbackTitle={selectedNews.title[lang]}
              />
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label={t.common.close}
                className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-[#FFFFFF]/95 border border-[#DCEEFF] text-[#34495E] flex items-center justify-center hover:bg-[#FFFFFF] active:scale-[0.96] cursor-pointer shadow-xs"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#8294A5]">
                <span className="font-medium text-[#7897B2]">{selectedNews.category[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{formatLocalizedDate(selectedNews.publishedAt, lang)}</span>
              </div>
              <h3 className="text-xl font-semibold text-[#34495E]">{selectedNews.title[lang]}</h3>
              <p className="text-sm text-[#34495E] leading-relaxed whitespace-pre-line">
                {selectedNews.content[lang] || selectedNews.summary[lang]}
              </p>
              {isSafeUrl(selectedNews.sourceUrl) && (
                <div className="pt-3 border-t border-[#DCEEFF]">
                  <a
                    href={selectedNews.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-sm font-medium text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all"
                  >
                    <span>{selectedNews.sourceLabel[lang] || t.home.originalSource}</span>
                    <ExternalLink className="w-4 h-4 text-[#7897B2]" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {selectedSong && (
        <SongPlayerModal
          song={selectedSong}
          lang={lang}
          t={t}
          onClose={() => setSelectedSong(null)}
        />
      )}
    </div>
  );
}
