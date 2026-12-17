import { useMemo, useState } from 'react';
import { Calendar, Clock, ExternalLink, Info, MapPin, Radio, Ticket } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { formatLocalizedWeekdayDate, formatLocalizedDate, getSiteTexts } from '../i18n/translations';
import { SafeImage } from '../components/SafeImage';
import { ThreeVenueScene } from '../components/three/ThreeVenueScene';
import { Venue2DPlan } from '../components/three/Venue2DPlan';
import { isSafeUrl } from '../services/cmsService';
import type { Language } from '../types/cms';

export function FanMeetingPage({ lang }: { lang: Language }) {
  const { cms } = useAppContext();
  const allTexts = getSiteTexts(cms.translations, lang);
  const t = allTexts.fanMeeting;

  const event = useMemo(
    () => cms.events.find((e) => e.isFeatured) || cms.events[0],
    [cms.events]
  );

  const venue = useMemo(
    () => cms.venues.find((v) => v.id === event?.venueId) || cms.venues[0],
    [cms.venues, event]
  );

  const venueSections = useMemo(
    () =>
      [...cms.seatingSections]
        .filter((s) => !venue || s.venueId === venue.id)
        .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })),
    [cms.seatingSections, venue]
  );

  const [planMode, setPlanMode] = useState<'2d' | '3d' | 'official'>('2d');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    venueSections[0]?.id || null
  );

  const activeSectionId = useMemo(() => {
    if (selectedSectionId && venueSections.some((s) => s.id === selectedSectionId)) {
      return selectedSectionId;
    }
    return venueSections[0]?.id || null;
  }, [venueSections, selectedSectionId]);

  const selectedSection = useMemo(
    () => venueSections.find((s) => s.id === activeSectionId) || null,
    [venueSections, activeSectionId]
  );

  if (!event) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-10 text-center text-sm text-[#8294A5]">
          {allTexts.common.noResults}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* Event Hero Overview */}
      <section className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-3 sm:p-4 lg:py-4 lg:pl-4 lg:pr-0 bg-[#F5F9FC]/60">
            <div className="rounded-2xl overflow-hidden border border-[#DCEEFF]/80">
              <SafeImage
                src={event.posterImage}
                alt={event.title[lang]}
                className="w-full h-auto block"
                fallbackTitle={event.title[lang]}
              />
            </div>
          </div>

          <div className="lg:col-span-6 p-7 sm:p-10 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#7897B2]">{t.overview}</p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#34495E] leading-snug">
                {event.title[lang]}
              </h1>
              <p className="text-sm font-medium text-[#7897B2]">{event.subtitle[lang]}</p>
              <p className="text-sm text-[#8294A5] leading-relaxed">{event.description[lang]}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#DCEEFF]/80 text-sm">
                <div className="space-y-1">
                  <dt className="text-xs text-[#8294A5] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#7897B2]" aria-hidden="true" />
                    <span>{t.dateLabel}</span>
                  </dt>
                  <dd className="font-medium text-[#34495E]">
                    {formatLocalizedWeekdayDate(event.eventDate, lang)}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs text-[#8294A5] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#7897B2]" aria-hidden="true" />
                    <span>{t.timeLabel}</span>
                  </dt>
                  <dd className="font-medium text-[#34495E] tabular-nums">
                    {event.startTime} – {event.endTime} (ICT)
                  </dd>
                </div>

                {venue && (
                  <div className="sm:col-span-2 space-y-1">
                    <dt className="text-xs text-[#8294A5] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#7897B2]" aria-hidden="true" />
                      <span>{t.venueLabel}</span>
                    </dt>
                    <dd className="font-medium text-[#34495E]">
                      {venue.name[lang]} · {venue.cityCountry[lang]}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {isSafeUrl(event.sourceUrl) && (
              <div className="pt-4 border-t border-[#DCEEFF]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-[#8294A5]">{t.noTicketSaleNote}</span>
                <a
                  href={event.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] active:scale-[0.98] transition-all w-full sm:w-auto"
                >
                  <span>{event.sourceLabel[lang]}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ticket Info, Livestream & Official Announcements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-7 sm:p-8 space-y-6">
          <h2 className="text-xl font-semibold text-[#34495E]">{t.ticketHeading}</h2>

          <div className="space-y-4 text-sm text-[#34495E]/90 leading-relaxed">
            <div className="flex items-start gap-3">
              <Ticket className="w-4 h-4 text-[#7897B2] shrink-0 mt-1" aria-hidden="true" />
              <p>{event.ticketInfo[lang]}</p>
            </div>
            <div className="flex items-start gap-3 pt-4 border-t border-[#DCEEFF]/70">
              <Radio className="w-4 h-4 text-[#3B826E] shrink-0 mt-1" aria-hidden="true" />
              <p>{event.livestreamInfo[lang]}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-7 sm:p-8 space-y-5">
          <h2 className="text-xl font-semibold text-[#34495E]">{t.announcementsHeading}</h2>
          <div className="divide-y divide-[#DCEEFF]">
            {event.announcements.map((ann, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="text-xs font-mono tabular-nums text-[#7897B2]">
                  {formatLocalizedDate(ann.date, lang)}
                </div>
                <p className="text-sm text-[#34495E] leading-relaxed">{ann.text[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 2D, 3D & Official Seating Chart */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl font-semibold text-[#34495E]">{t.seatingHeading}</h2>
            <p className="text-sm text-[#8294A5]">{t.selectSectionHint}</p>
          </div>

          <div
            role="tablist"
            aria-label="Seating map view"
            className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-gradient-to-r from-[#EAF5FF] to-[#E8F8F0] border border-[#CBE6FA] rounded-xl w-full sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={planMode === '2d'}
              onClick={() => setPlanMode('2d')}
              className={`px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-lg transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                planMode === '2d'
                  ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] text-[#1D3E53] shadow-xs border border-[#96C8EE]'
                  : 'text-[#6C869B] hover:text-[#24435A]'
              }`}
            >
              {t.view2D}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={planMode === '3d'}
              onClick={() => setPlanMode('3d')}
              className={`px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-lg transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                planMode === '3d'
                  ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] text-[#1D3E53] shadow-xs border border-[#96C8EE]'
                  : 'text-[#6C869B] hover:text-[#24435A]'
              }`}
            >
              {t.view3D}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={planMode === 'official'}
              onClick={() => setPlanMode('official')}
              className={`px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-lg transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                planMode === 'official'
                  ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] text-[#1D3E53] shadow-xs border border-[#96C8EE]'
                  : 'text-[#6C869B] hover:text-[#24435A]'
              }`}
            >
              {t.viewOfficial}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            {planMode === '2d' ? (
              <Venue2DPlan
                sections={venueSections}
                selectedSectionId={activeSectionId}
                onSelectSection={setSelectedSectionId}
                lang={lang}
              />
            ) : planMode === '3d' ? (
              <ThreeVenueScene
                sections={venueSections}
                selectedSectionId={activeSectionId}
                onSelectSection={setSelectedSectionId}
                lang={lang}
              />
            ) : (
              <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-4 sm:p-6">
                <div className="rounded-2xl overflow-hidden border border-[#DCEEFF]/80 bg-[#F5F9FC]">
                  <SafeImage
                    src="/assets/aistudio/image_fdc4edd4.png"
                    alt={`${event.title[lang]} Seating & Pricing Chart`}
                    className="w-full h-auto block"
                    fallbackTitle={event.title[lang]}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Zone Information Panel */}
          <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="space-y-2 pb-4 border-b border-[#DCEEFF]/80">
              <p className="text-xs font-semibold text-[#7897B2]">{t.selectedZone}</p>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {venueSections.map((sec) => {
                  const active = activeSectionId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-2 py-2 min-h-[44px] text-xs font-semibold rounded-xl border transition-all active:scale-[0.97] cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border-[#7AB4E0] text-[#1D3E53] shadow-xs'
                          : 'bg-[#F2F9FD] border-[#CBE6FA] text-[#24435A] hover:bg-[#E4F2FF]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/10"
                        style={{ backgroundColor: sec.colorHex }}
                        aria-hidden="true"
                      />
                      <span>{sec.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedSection ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#7897B2]">
                  <span
                    className="w-3 h-3 rounded-xs shrink-0 border border-black/10"
                    style={{ backgroundColor: selectedSection.colorHex }}
                    aria-hidden="true"
                  />
                  <span>
                    {selectedSection.tier} · {selectedSection.code}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#34495E]">
                  {selectedSection.name[lang]}
                </h3>
                <p className="text-sm text-[#34495E]/90 leading-relaxed">
                  {selectedSection.description[lang]}
                </p>
                <p className="text-xs text-[#8294A5] leading-relaxed pt-2 border-t border-[#F5F9FC]">
                  {selectedSection.notes[lang]}
                </p>
              </div>
            ) : (
              <p className="text-sm text-[#8294A5]">{t.selectSectionHint}</p>
            )}

            {venue && (
              <div className="p-4 rounded-2xl bg-[#F5F9FC] border border-[#DCEEFF] text-xs text-[#8294A5] leading-relaxed flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#7897B2] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{venue.seatingDisclaimer[lang]}</span>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Venue Information & Directions */}
      {venue && (
        <section className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl p-7 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DCEEFF]">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#7897B2]">{t.venueInfoHeading}</p>
              <h2 className="text-2xl font-semibold text-[#34495E]">{venue.name[lang]}</h2>
            </div>
            {isSafeUrl(venue.googleMapsUrl) && (
              <a
                href={venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#DCEEFF]/70 hover:bg-[#DCEEFF] active:scale-[0.98] text-xs font-semibold text-[#34495E] transition-all w-full sm:w-auto"
              >
                <MapPin className="w-4 h-4 text-[#7897B2]" aria-hidden="true" />
                <span>{t.openGoogleMaps}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#F5F9FC] border border-[#DCEEFF]">
              <SafeImage
                src={venue.photos[0] || event.posterImage}
                alt={venue.name[lang]}
                className="w-full h-auto block"
                fallbackTitle={venue.name[lang]}
              />
            </div>

            <div className="lg:col-span-7 space-y-5 text-sm">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-[#7897B2]">{t.addressLabel}</h3>
                <p className="text-[#34495E] leading-relaxed">{venue.address[lang]}</p>
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-[#7897B2]">{t.transportHeading}</h3>
                <p className="text-[#8294A5] leading-relaxed">{venue.transportation[lang]}</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
