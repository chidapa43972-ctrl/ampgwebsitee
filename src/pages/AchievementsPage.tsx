import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Search, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  formatLocalizedDate,
  getCategoryLabel,
  getSiteTexts,
  normalizeAchievementCategory,
} from '../i18n/translations';
import { SafeImage } from '../components/SafeImage';
import { isSafeUrl } from '../services/cmsService';
import type { Achievement, AchievementCategory, Language } from '../types/cms';

const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Series',
  'Movies',
  'Variety Show',
  'Awards',
  'Behind the Scenes & Reaction',
];

export function AchievementsPage({ lang }: { lang: Language }) {
  const { cms } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const allTexts = getSiteTexts(cms.translations, lang);
  const t = allTexts.achievements;

  const [category, setCategory] = useState<'all' | AchievementCategory>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'timeline' | 'gallery'>('grid');
  const [activeItem, setActiveItem] = useState<Achievement | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    const itemId = searchParams.get('item');
    if (itemId) {
      const found = cms.achievements.find((a) => a.id === itemId);
      if (found) setActiveItem(found);
    }
  }, [cms.achievements, searchParams]);

  const years = useMemo(() => {
    const set = new Set(cms.achievements.map((a) => a.year));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [cms.achievements]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cms.achievements
      .filter((item) => {
        if (category !== 'all' && normalizeAchievementCategory(item.category) !== category) {
          return false;
        }
        if (yearFilter !== 'all' && item.year !== yearFilter) return false;
        if (!q) return true;
        return (
          item.title.en.toLowerCase().includes(q) ||
          item.title.th.toLowerCase().includes(q) ||
          item.description.en.toLowerCase().includes(q) ||
          item.description.th.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.dateLabel.localeCompare(a.dateLabel));
  }, [cms.achievements, category, yearFilter, search]);

  const openDetail = (item: Achievement) => {
    setActiveItem(item);
    setSearchParams({ item: item.id });
  };

  const closeDetail = () => {
    setActiveItem(null);
    setSearchParams({});
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
      {/* Header */}
      <header className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#34495E]">
            {t.title}
          </h1>
          <p className="text-sm sm:text-base text-[#8294A5]">{t.subtitle}</p>
        </div>

        {/* Controls Bar */}
        <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-4 space-y-4">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="w-4 h-4 text-[#8294A5] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] placeholder:text-[#8294A5] focus:outline-2 focus:outline-[#7897B2]"
                />
              </div>

              <select
                aria-label={t.allYears}
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="px-3.5 py-2.5 min-h-[44px] text-sm rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] focus:outline-2 focus:outline-[#7897B2]"
              >
                <option value="all">{t.allYears}</option>
                {years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* View Switcher */}
            <div
              role="tablist"
              aria-label="Archive view"
              className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-gradient-to-r from-[#EAF5FF] to-[#E8F8F0] border border-[#CBE6FA] rounded-xl w-full sm:w-auto"
            >
              {(
                [
                  { id: 'grid', label: t.gridView },
                  { id: 'timeline', label: t.timelineView },
                  { id: 'gallery', label: t.galleryTab },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === tab.id}
                  onClick={() => setViewMode(tab.id)}
                  className={`px-2.5 sm:px-3.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-lg transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === tab.id
                      ? 'bg-[#FFFFFF] text-[#24435A] shadow-xs border border-[#CBE6FA]'
                      : 'text-[#6C869B] hover:text-[#24435A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          {viewMode !== 'gallery' && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#CBE6FA]/70">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`px-3.5 py-2 min-h-[44px] sm:min-h-[36px] text-xs font-semibold rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                  category === 'all'
                    ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border-[#96C8EE] text-[#1D3E53] shadow-xs'
                    : 'bg-[#F2F9FD] border-[#CBE6FA] text-[#24435A] hover:bg-[#E4F2FF]'
                }`}
              >
                {t.allCategories}
              </button>
              {ACHIEVEMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 min-h-[44px] sm:min-h-[36px] text-xs font-semibold rounded-xl border transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border-[#96C8EE] text-[#1D3E53] shadow-xs'
                      : 'bg-[#F2F9FD] border-[#CBE6FA] text-[#24435A] hover:bg-[#E4F2FF]'
                  }`}
                >
                  {getCategoryLabel(allTexts, cat)}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <>
          {filtered.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-12 text-center text-sm text-[#8294A5]">
              {t.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  onClick={() => openDetail(item)}
                  className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl overflow-hidden flex flex-col cursor-pointer hover:border-[#7897B2] transition-colors"
                >
                  <div className="bg-[#F5F9FC] overflow-hidden">
                    <SafeImage
                      src={item.coverImage}
                      alt={item.title[lang]}
                      className="w-full h-auto block"
                      fallbackTitle={item.title[lang]}
                    />
                  </div>
                  <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#8294A5]">
                        <span className="font-medium text-[#7897B2]">{getCategoryLabel(allTexts, item.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.year}</span>
                      </div>
                      <h2 className="text-lg font-semibold text-[#34495E] leading-snug">
                        {item.title[lang]}
                      </h2>
                      <p className="text-sm text-[#8294A5] line-clamp-3 leading-relaxed">
                        {item.description[lang]}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* TIMELINE VIEW */}
      {viewMode === 'timeline' && (
        <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-6 sm:p-10">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#8294A5] text-center py-8">{t.empty}</p>
          ) : (
            <div className="divide-y divide-[#DCEEFF]">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="py-6 first:pt-0 last:pb-0 flex flex-col md:flex-row gap-6 items-start"
                >
                  <div className="md:w-36 shrink-0 space-y-1">
                    <div className="text-lg font-semibold font-mono tabular-nums text-[#34495E]">
                      {item.year}
                    </div>
                    <div className="text-xs text-[#8294A5] tabular-nums">
                      {formatLocalizedDate(item.dateLabel, lang)}
                    </div>
                  </div>

                  <div className="w-full md:w-48 rounded-xl overflow-hidden bg-[#F5F9FC] shrink-0">
                    <SafeImage
                      src={item.coverImage}
                      alt={item.title[lang]}
                      className="w-full h-auto block"
                      fallbackTitle={item.title[lang]}
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="text-xs font-medium text-[#7897B2]">{getCategoryLabel(allTexts, item.category)}</div>
                    <h2 className="text-lg font-semibold text-[#34495E]">{item.title[lang]}</h2>
                    <p className="text-sm text-[#8294A5] leading-relaxed">
                      {item.description[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-xs font-semibold text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all cursor-pointer mt-1"
                    >
                      {allTexts.home.viewDetails} →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* IMAGE GALLERY VIEW */}
      {viewMode === 'gallery' && (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {cms.galleries.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setLightboxImage({
                  src: item.imageUrl,
                  caption: `${item.title[lang]} — ${item.caption[lang]}`,
                })
              }
              className="group block w-full break-inside-avoid text-left bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl overflow-hidden cursor-pointer hover:border-[#7897B2] transition-colors"
            >
              <div className="bg-[#F5F9FC] overflow-hidden">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title[lang]}
                  className="w-full h-auto block group-hover:scale-[1.02] transition-transform duration-200"
                  fallbackTitle={item.title[lang]}
                />
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs text-[#7897B2]">
                  {item.category} · {formatLocalizedDate(item.takenAt, lang)}
                </div>
                <div className="text-sm font-semibold text-[#34495E]">{item.title[lang]}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Project Detail Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#34495E]/45 flex items-center justify-center p-4"
          onClick={closeDetail}
        >
          <div
            className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl max-w-2xl w-full overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#F5F9FC] relative">
              <SafeImage
                src={activeItem.coverImage}
                alt={activeItem.title[lang]}
                className="w-full h-auto block"
                fallbackTitle={activeItem.title[lang]}
              />
              <button
                type="button"
                onClick={closeDetail}
                aria-label={t.close}
                className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-[#FFFFFF]/95 border border-[#DCEEFF] text-[#34495E] flex items-center justify-center hover:bg-[#FFFFFF] active:scale-[0.96] cursor-pointer shadow-xs"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 text-xs text-[#8294A5]">
                <span className="font-medium text-[#7897B2]">{getCategoryLabel(allTexts, activeItem.category)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatLocalizedDate(activeItem.dateLabel, lang)}
                </span>
              </div>
              <h2 className="text-2xl font-semibold text-[#34495E]">{activeItem.title[lang]}</h2>
              <p className="text-sm sm:text-base text-[#34495E]/90 leading-relaxed">
                {activeItem.description[lang]}
              </p>

              {activeItem.galleryImages.length > 1 && (
                <div className="grid grid-cols-3 gap-3 pt-2 items-start">
                  {activeItem.galleryImages.map((img, i) => (
                    <div
                      key={i}
                      className="rounded-xl overflow-hidden bg-[#F5F9FC] border border-[#DCEEFF]"
                    >
                      <SafeImage
                        src={img}
                        alt={`${activeItem.title[lang]} ${i + 1}`}
                        className="w-full h-auto block"
                      />
                    </div>
                  ))}
                </div>
              )}

              {isSafeUrl(activeItem.referenceUrl) && (
                <div className="pt-4 border-t border-[#DCEEFF]">
                  <a
                    href={activeItem.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-sm font-medium text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all"
                  >
                    <span>{activeItem.referenceLabel[lang] || t.referenceLink}</span>
                    <ExternalLink className="w-4 h-4 text-[#7897B2]" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#34495E]/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#FFFFFF] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#F5F9FC]">
              <SafeImage
                src={lightboxImage.src}
                alt={lightboxImage.caption}
                className="w-full max-h-[75vh] object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label={t.close}
                className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-[#FFFFFF]/95 border border-[#DCEEFF] text-[#34495E] flex items-center justify-center active:scale-[0.96] cursor-pointer shadow-xs"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 text-sm text-[#34495E]">{lightboxImage.caption}</div>
          </div>
        </div>
      )}
    </div>
  );
}
