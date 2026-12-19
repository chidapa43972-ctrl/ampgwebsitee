import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  MapPin,
  Search,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  formatLocalizedDate,
  formatLocalizedWeekdayDate,
  getCategoryLabel,
  getSiteTexts,
  normalizeScheduleCategory,
} from '../i18n/translations';
import { SafeImage } from '../components/SafeImage';
import { isSafeUrl } from '../services/cmsService';
import type { Language, ScheduleCategory, ScheduleItem } from '../types/cms';

type CalendarView = 'month' | 'week' | 'agenda';

const CATEGORIES: ScheduleCategory[] = ['Almond', 'Progress', 'AlmondProgress', 'PONPON'];

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function SchedulePage({ lang }: { lang: Language }) {
  const { cms, showToast } = useAppContext();
  const [searchParams] = useSearchParams();
  const allTexts = getSiteTexts(cms.translations, lang);
  const t = allTexts.schedule;

  const initialDateParam = searchParams.get('date');
  const initialFocusDate = useMemo(() => {
    if (initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam)) {
      return initialDateParam;
    }
    const todayIso = toIsoDate(new Date());
    const nextUpcoming = cms.schedules.find((s) => s.eventDate >= todayIso);
    return nextUpcoming?.eventDate || cms.schedules[0]?.eventDate || todayIso;
  }, [cms.schedules, initialDateParam]);

  const [selectedDate, setSelectedDate] = useState<string>(initialFocusDate);
  const [cursorMonth, setCursorMonth] = useState<Date>(() => {
    const [y, m] = initialFocusDate.split('-').map(Number);
    return new Date(y, (m || 1) - 1, 1);
  });
  const [view, setView] = useState<CalendarView>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ScheduleCategory>('all');
  const [hashtagQuery, setHashtagQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam)) {
      setSelectedDate(initialDateParam);
      const [y, m] = initialDateParam.split('-').map(Number);
      setCursorMonth(new Date(y, m - 1, 1));
    }
  }, [initialDateParam]);

  const filteredSchedules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cms.schedules.filter((item) => {
      if (categoryFilter !== 'all' && normalizeScheduleCategory(item.category) !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.en.toLowerCase().includes(q) ||
        item.title.th.toLowerCase().includes(q) ||
        item.venue.en.toLowerCase().includes(q) ||
        item.venue.th.toLowerCase().includes(q)
      );
    });
  }, [cms.schedules, categoryFilter, searchQuery]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    filteredSchedules.forEach((item) => {
      const existing = map.get(item.eventDate) || [];
      existing.push(item);
      map.set(item.eventDate, existing);
    });
    return map;
  }, [filteredSchedules]);

  const selectedDateEvents = useMemo(
    () => eventsByDate.get(selectedDate) || [],
    [eventsByDate, selectedDate]
  );

  // Calendar grid days for Month view
  const monthGridDays = useMemo(() => {
    const year = cursorMonth.getFullYear();
    const month = cursorMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { iso: string; dayNum: number; inCurrentMonth: boolean }[] = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      cells.push({ iso: toIsoDate(d), dayNum: d.getDate(), inCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      cells.push({ iso: toIsoDate(dateObj), dayNum: d, inCurrentMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const nextIdx = cells.length - (startOffset + daysInMonth) + 1;
      const d = new Date(year, month + 1, nextIdx);
      cells.push({ iso: toIsoDate(d), dayNum: d.getDate(), inCurrentMonth: false });
    }
    return cells;
  }, [cursorMonth]);

  // Week days around selectedDate
  const weekDays = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const base = new Date(y, m - 1, d);
    const dayOfWeek = base.getDay();
    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(y, m - 1, d - dayOfWeek + i);
      return {
        iso: toIsoDate(dt),
        label: new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(dt),
      };
    });
  }, [selectedDate, lang]);

  const weekdayLabels = useMemo(() => {
    const base = new Date(2026, 0, 4); // Sunday
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + idx);
      return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
        weekday: 'short',
      }).format(d);
    });
  }, [lang]);

  const monthTitle = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(cursorMonth);

  const shiftMonth = (delta: number) => {
    setCursorMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const shiftWeek = (delta: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const next = new Date(y, m - 1, d + delta * 7);
    const nextIso = toIsoDate(next);
    setSelectedDate(nextIso);
    setCursorMonth(new Date(next.getFullYear(), next.getMonth(), 1));
  };

  const copyText = async (text: string, idKey: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(idKey);
      showToast(`${t.copied}: ${text}`);
      window.setTimeout(() => setCopiedId((prev) => (prev === idKey ? null : prev)), 1800);
    } catch {
      showToast('Clipboard unavailable', 'error');
    }
  };

  // Hashtag & keyword hub grouped by event
  const hashtagEvents = useMemo(() => {
    const q = hashtagQuery.trim().toLowerCase();
    return cms.schedules.filter((ev) => {
      if (ev.hashtags.length === 0 && ev.keywords[lang].length === 0) return false;
      if (!q) return true;
      return (
        ev.title[lang].toLowerCase().includes(q) ||
        ev.hashtags.some((h) => h.toLowerCase().includes(q)) ||
        ev.keywords.en.some((k) => k.toLowerCase().includes(q)) ||
        ev.keywords.th.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [cms.schedules, hashtagQuery, lang]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      {/* Header & Controls */}
      <header className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#34495E]">
            {t.title}
          </h1>
          <p className="text-sm sm:text-base text-[#8294A5]">{t.subtitle}</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-4 h-4 text-[#8294A5] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] placeholder:text-[#8294A5] focus:outline-2 focus:outline-[#7897B2]"
              />
            </div>

            <select
              aria-label={t.allCategories}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | ScheduleCategory)}
              className="px-3.5 py-2.5 min-h-[44px] text-sm rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] focus:outline-2 focus:outline-[#7897B2]"
            >
              <option value="all">{t.allCategories}</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(allTexts, cat)}
                </option>
              ))}
            </select>
          </div>

          {/* Calendar View Switcher */}
          <div
            role="tablist"
            aria-label="Calendar view"
            className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-gradient-to-r from-[#EAF5FF] to-[#E8F8F0] border border-[#CBE6FA] rounded-xl w-full sm:w-auto"
          >
            {(
              [
                { id: 'month', label: t.monthView },
                { id: 'week', label: t.weekView },
                { id: 'agenda', label: t.agendaView },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={view === tab.id}
                onClick={() => setView(tab.id)}
                className={`px-3 sm:px-3.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-lg transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                  view === tab.id
                    ? 'bg-[#FFFFFF] text-[#24435A] shadow-xs border border-[#CBE6FA]'
                    : 'text-[#6C869B] hover:text-[#24435A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Calendar + Detail Panel Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Calendar Surface */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-5 sm:p-7 space-y-5">
          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCEEFF]/80">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (view === 'week' ? shiftWeek(-1) : shiftMonth(-1))}
                aria-label="Previous"
                className="w-11 h-11 rounded-xl border border-[#DCEEFF] bg-[#F5F9FC] flex items-center justify-center text-[#34495E] hover:bg-[#DCEEFF]/60 active:scale-[0.96] transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-base sm:text-lg font-semibold text-[#34495E] px-2 min-w-[150px] sm:min-w-[160px] text-center">
                {monthTitle}
              </h2>
              <button
                type="button"
                onClick={() => (view === 'week' ? shiftWeek(1) : shiftMonth(1))}
                aria-label="Next"
                className="w-11 h-11 rounded-xl border border-[#DCEEFF] bg-[#F5F9FC] flex items-center justify-center text-[#34495E] hover:bg-[#DCEEFF]/60 active:scale-[0.96] transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#8294A5]">
              <span className="inline-flex items-center gap-1.5 text-[#34495E]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3B826E]" aria-hidden="true" />
                <span>{t.confirmed}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#7897B2]">
                <HelpCircle className="w-3.5 h-3.5 text-[#B7791F]" aria-hidden="true" />
                <span>{t.tentative}</span>
              </span>
            </div>
          </div>

          {/* MONTHLY VIEW */}
          {view === 'month' && (
            <div>
              <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-medium text-[#8294A5]">
                {weekdayLabels.map((wd) => (
                  <div key={wd} className="py-1.5">
                    {wd}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthGridDays.map((cell) => {
                  const dayEvents = eventsByDate.get(cell.iso) || [];
                  const isSelected = cell.iso === selectedDate;
                  const hasEvents = dayEvents.length > 0;
                  const allTentative =
                    hasEvents && dayEvents.every((ev) => ev.confirmation === 'tentative');

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => setSelectedDate(cell.iso)}
                      className={`min-h-[68px] sm:min-h-[80px] p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#66A4D4] bg-gradient-to-br from-[#CBE6FF]/75 to-[#CEF2E2]/75'
                          : hasEvents
                            ? allTentative
                              ? 'border-amber-200 bg-amber-50/45 hover:border-[#66A4D4]'
                              : 'border-[#C6EDD9] bg-[#DDF3E9]/60 hover:border-[#66A4D4]'
                            : 'border-transparent hover:bg-[#EAF5FF]/60'
                      } ${cell.inCurrentMonth ? 'text-[#24435A]' : 'text-[#8294A5]/50'}`}
                    >
                      <span className="text-xs font-medium tabular-nums">{cell.dayNum}</span>
                      {hasEvents && (
                        <div className="space-y-0.5 w-full">
                          <span className="block text-[10px] font-medium truncate text-[#34495E]">
                            {dayEvents[0].title[lang]}
                          </span>
                          {dayEvents.length > 1 && (
                            <span className="block text-[10px] text-[#7897B2] tabular-nums">
                              +{dayEvents.length - 1}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* WEEKLY VIEW */}
          {view === 'week' && (
            <div className="space-y-2.5">
              {weekDays.map((day) => {
                const dayEvents = eventsByDate.get(day.iso) || [];
                const isSelected = day.iso === selectedDate;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => setSelectedDate(day.iso)}
                    className={`w-full p-4 rounded-2xl border text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#7897B2] bg-[#DCEEFF]/40'
                        : 'border-[#DCEEFF] bg-[#F5F9FC]/40 hover:bg-[#F5F9FC]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#34495E] min-w-[120px]">
                      {day.label}
                    </div>
                    <div className="flex-1 text-sm text-[#8294A5]">
                      {dayEvents.length === 0 ? (
                        <span>—</span>
                      ) : (
                        <div className="space-y-1">
                          {dayEvents.map((ev) => (
                            <div key={ev.id} className="text-[#34495E] font-medium">
                              <span className="font-mono text-xs text-[#7897B2] mr-2 tabular-nums">
                                {ev.startTime}
                              </span>
                              {ev.title[lang]}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* AGENDA / LIST VIEW */}
          {view === 'agenda' && (
            <div className="divide-y divide-[#DCEEFF]">
              {filteredSchedules.length === 0 ? (
                <p className="py-8 text-sm text-[#8294A5] text-center">{t.noEventsOnDate}</p>
              ) : (
                filteredSchedules.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedDate(ev.eventDate)}
                    className={`w-full py-4 px-3 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F9FC] rounded-xl transition-colors cursor-pointer ${
                      selectedDate === ev.eventDate ? 'bg-[#DCEEFF]/30' : ''
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#7897B2]">
                        <span className="tabular-nums font-medium">
                          {formatLocalizedDate(ev.eventDate, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {ev.startTime}–{ev.endTime}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(allTexts, ev.category)}</span>
                      </div>
                      <div className="text-sm font-semibold text-[#34495E]">{ev.title[lang]}</div>
                      <div className="text-xs text-[#8294A5]">{ev.venue[lang]}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                        ev.confirmation === 'confirmed' ? 'text-[#3B826E]' : 'text-[#B7791F]'
                      }`}
                    >
                      {ev.confirmation === 'confirmed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {ev.confirmation === 'confirmed' ? t.confirmed : t.tentative}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Event Detail Panel */}
        <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1 pb-4 border-b border-[#DCEEFF]/80">
            <p className="text-xs font-semibold text-[#7897B2]">{t.selectedDateEvents}</p>
            <h2 className="text-lg font-semibold text-[#34495E]">
              {formatLocalizedWeekdayDate(selectedDate, lang)}
            </h2>
          </div>

          {selectedDateEvents.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CalendarIcon className="w-8 h-8 text-[#DCEEFF] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#34495E] font-medium">{t.noEventsOnDate}</p>
              <p className="text-xs text-[#8294A5] max-w-xs mx-auto">{t.selectPrompt}</p>
            </div>
          ) : (
            <div className="space-y-8">
              {selectedDateEvents.map((ev) => (
                <div key={ev.id} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#7897B2]">{getCategoryLabel(allTexts, ev.category)}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        ev.confirmation === 'confirmed' ? 'text-[#3B826E]' : 'text-[#B7791F]'
                      }`}
                    >
                      {ev.confirmation === 'confirmed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {ev.confirmation === 'confirmed' ? t.confirmed : t.tentative}
                      </span>
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-[#34495E] leading-snug">
                    {ev.title[lang]}
                  </h3>

                  <div className="space-y-1.5 text-sm text-[#8294A5]">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#7897B2] shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">
                        {ev.startTime} – {ev.endTime}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin
                        className="w-4 h-4 text-[#7897B2] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{ev.venue[lang]}</span>
                    </div>
                  </div>

                  <p className="text-sm text-[#34495E]/90 leading-relaxed">
                    {ev.description[lang]}
                  </p>

                  {ev.photos.length > 0 && (
                    <div className="rounded-xl overflow-hidden bg-[#F5F9FC] border border-[#DCEEFF]">
                      <SafeImage
                        src={ev.photos[0]}
                        alt={ev.title[lang]}
                        className="w-full h-auto block"
                        fallbackTitle={ev.title[lang]}
                      />
                    </div>
                  )}

                  {/* Event Hashtags & Keywords */}
                  {(ev.hashtags.length > 0 || ev.keywords[lang].length > 0) && (
                    <div className="pt-4 border-t border-[#DCEEFF]/70 space-y-3">
                      {ev.hashtags.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#7897B2]">{t.hashtagsLabel}</span>
                            <button
                              type="button"
                              onClick={() =>
                                void copyText(ev.hashtags.join(' '), `all-tags-${ev.id}`)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#DDF3E9]/70 border border-[#DDF3E9] text-xs font-semibold text-[#34495E] hover:bg-[#DDF3E9] active:scale-[0.98] transition-all cursor-pointer"
                            >
                              {copiedId === `all-tags-${ev.id}` ? (
                                <Check className="w-3.5 h-3.5 text-[#3B826E]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{t.copyAll}</span>
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {ev.hashtags.map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => void copyText(tag, `${ev.id}-${tag}`)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] hover:bg-[#DCEEFF]/70 active:scale-[0.98] text-xs font-medium text-[#34495E] transition-all cursor-pointer"
                              >
                                <span>{tag}</span>
                                <Copy className="w-3 h-3 text-[#7897B2]" aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {ev.keywords[lang].length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#7897B2]">{t.keywordsLabel}</span>
                            <button
                              type="button"
                              onClick={() =>
                                void copyText(ev.keywords[lang].join(' '), `kw-${ev.id}`)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-xs font-medium text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5 text-[#7897B2]" />
                              <span>{t.copyKeywords}</span>
                            </button>
                          </div>
                          <p className="text-xs text-[#8294A5]">
                            {ev.keywords[lang].join(' · ')}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {isSafeUrl(ev.sourceUrl) && (
                    <div className="pt-2">
                      <a
                        href={ev.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-xs font-semibold text-[#34495E] hover:bg-[#DCEEFF]/70 active:scale-[0.98] transition-all"
                      >
                        <span>{t.source}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#7897B2]" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </section>

      {/* HASHTAG & KEYWORD MANAGEMENT HUB */}
      <section className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-6 sm:p-9 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-[#34495E]">
              {t.hashtagHub.trim().toLowerCase() === 'hashtag & keyword hub'
                ? 'Hashtag & Keyword'
                : t.hashtagHub}
            </h2>
            <p className="text-sm text-[#8294A5]">{t.hashtagHubSubtitle}</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#8294A5] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={hashtagQuery}
              onChange={(e) => setHashtagQuery(e.target.value)}
              placeholder={t.searchHashtags}
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] placeholder:text-[#8294A5] focus:outline-2 focus:outline-[#7897B2]"
            />
          </div>
        </div>

        {hashtagEvents.length === 0 ? (
          <p className="text-sm text-[#8294A5] py-6 text-center">{allTexts.common.noResults}</p>
        ) : (
          <div className="divide-y divide-[#DCEEFF]">
            {hashtagEvents.map((ev) => (
              <div
                key={ev.id}
                className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-lg">
                  <div className="text-xs text-[#8294A5] tabular-nums">
                    {formatLocalizedDate(ev.eventDate, lang)} · {getCategoryLabel(allTexts, ev.category)}
                  </div>
                  <div className="text-base font-semibold text-[#34495E]">{ev.title[lang]}</div>
                  {ev.keywords[lang].length > 0 && (
                    <div className="text-xs text-[#8294A5]">
                      {ev.keywords[lang].join(' · ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ev.hashtags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => void copyText(tag, `hub-${ev.id}-${tag}`)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] hover:bg-[#DCEEFF] active:scale-[0.98] text-xs font-medium text-[#34495E] transition-all cursor-pointer"
                    >
                      <span>{tag}</span>
                      <Copy className="w-3 h-3 text-[#7897B2]" aria-hidden="true" />
                    </button>
                  ))}
                  {ev.hashtags.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void copyText(ev.hashtags.join(' '), `hub-all-${ev.id}`)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-[#DDF3E9]/70 border border-[#DDF3E9] hover:bg-[#DDF3E9] active:scale-[0.98] text-xs font-semibold text-[#34495E] transition-all cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#3B826E]" aria-hidden="true" />
                      <span>{t.copyAll}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
