import { useAppContext } from '../../context/AppContext';
import { getSiteTexts } from '../../i18n/translations';
import type { Language, SeatingSection } from '../../types/cms';

interface Venue2DPlanProps {
  sections: SeatingSection[];
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  lang: Language;
}

const PRICING_LEGEND = [
  { color: '#155196', price: '6,500', zones: 'A2, A3' },
  { color: '#2E9E47', price: '4,900', zones: 'B2, B3' },
  { color: '#7C4828', price: '3,900', zones: 'A1, A4, C2, C3' },
  { color: '#6AB2EA', price: '3,500', zones: 'B1, B4' },
  { color: '#F27B21', price: '3,000', zones: 'C1, C4' },
  { color: '#C48B5C', price: '2,500', zones: 'D1, D2' },
  { color: '#D14845', price: '2,000', zones: 'E1–E4' },
  { color: '#F8CE27', price: '1,500', zones: 'TTM / Rear' },
];

export function Venue2DPlan({
  sections,
  selectedSectionId,
  onSelectSection,
  lang,
}: Venue2DPlanProps) {
  const { cms } = useAppContext();
  const t = getSiteTexts(cms.translations, lang).fanMeeting;

  const findZone = (code: string) =>
    sections.find((s) => s.code.toUpperCase() === code.toUpperCase());

  const renderZoneButton = (
    code: string,
    extraClass = '',
    fallbackColor = '#7897B2',
    darkText = false
  ) => {
    const zone = findZone(code);
    if (!zone) {
      return (
        <div
          className={`flex items-center justify-center rounded-md text-xs font-semibold text-white/90 ${extraClass}`}
          style={{ backgroundColor: fallbackColor }}
        >
          {code}
        </div>
      );
    }
    const active = selectedSectionId === zone.id;
    return (
      <button
        key={zone.id}
        type="button"
        onClick={() => onSelectSection(zone.id)}
        aria-pressed={active}
        aria-label={`${zone.code} - ${zone.name[lang]}`}
        style={{ backgroundColor: zone.colorHex || fallbackColor }}
        className={`relative flex items-center justify-center font-semibold text-xs sm:text-sm tracking-tight rounded-md transition-all active:scale-[0.96] cursor-pointer select-none ${
          darkText ? 'text-[#24435A]' : 'text-white'
        } ${
          active
            ? 'ring-2 ring-[#24435A] ring-offset-2 ring-offset-[#E6F5F7] shadow-lg brightness-110 z-10'
            : 'hover:brightness-110 opacity-95'
        } ${extraClass}`}
      >
        <span>{zone.code}</span>
      </button>
    );
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-3xl p-4 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D8FB5]">
        <span className="font-semibold">{t.unofficialBadge}</span>
        <span>{t.noTicketSaleNote}</span>
      </div>

      {/* Soft Light Blue & Mint Green Hall Floor */}
      <div className="rounded-2xl bg-gradient-to-br from-[#DCEEFF] via-[#EAF7FB] to-[#DDF3E9] border border-[#B3D8F5] p-3 sm:p-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          {/* Interactive Seating Map Column */}
          <div className="xl:col-span-8 space-y-2.5 max-w-[540px] mx-auto w-full">
            {/* STAGE + Extended Thrust + Center A-Stage */}
            <div className="relative">
              {/* Main Stage Deck */}
              <div className="mx-auto w-[72%] bg-[#FFFFFF] text-[#24435A] border-2 border-[#8ABCE4] font-bold tracking-wider text-center py-4 sm:py-5 rounded-md text-base sm:text-xl shadow-xs">
                {t.stageLabel}
              </div>

              {/* Row A + Central Thrust Catwalk */}
              <div className="grid grid-cols-12 gap-1.5 sm:gap-2 mt-2 items-stretch">
                {/* A1 Left Wing (tapered top-left edge) */}
                <div className="col-span-2 pt-2">
                  {renderZoneButton('A1', 'w-full h-full min-h-[82px] sm:min-h-[104px] rounded-tl-2xl', '#7C4828')}
                </div>

                {/* A2 Front Center Left */}
                <div className="col-span-3">
                  {renderZoneButton('A2', 'w-full h-full min-h-[90px] sm:min-h-[112px]', '#155196')}
                </div>

                {/* Central Thrust Walkway + Stylized A Center Stage */}
                <div className="col-span-2 flex flex-col items-center -mt-2">
                  <div className="w-5 sm:w-6 flex-1 bg-[#FFFFFF] border-x-2 border-[#8ABCE4] min-h-[58px] sm:min-h-[74px]" />
                  <div className="w-full max-w-[54px] h-9 sm:h-11 bg-[#FFFFFF] text-[#24435A] rounded-t-xl rounded-b-md flex items-center justify-center font-extrabold text-sm sm:text-base shadow-xs border-2 border-[#8ABCE4]">
                    A
                  </div>
                </div>

                {/* A3 Front Center Right */}
                <div className="col-span-3">
                  {renderZoneButton('A3', 'w-full h-full min-h-[90px] sm:min-h-[112px]', '#155196')}
                </div>

                {/* A4 Right Wing (tapered top-right edge) */}
                <div className="col-span-2 pt-2">
                  {renderZoneButton('A4', 'w-full h-full min-h-[82px] sm:min-h-[104px] rounded-tr-2xl', '#7C4828')}
                </div>
              </div>
            </div>

            {/* Row B */}
            <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
              <div className="col-span-2">
                {renderZoneButton('B1', 'w-full min-h-[54px] sm:min-h-[64px]', '#6AB2EA')}
              </div>
              <div className="col-span-4">
                {renderZoneButton('B2', 'w-full min-h-[54px] sm:min-h-[64px]', '#2E9E47')}
              </div>
              <div className="col-span-4">
                {renderZoneButton('B3', 'w-full min-h-[54px] sm:min-h-[64px]', '#2E9E47')}
              </div>
              <div className="col-span-2">
                {renderZoneButton('B4', 'w-full min-h-[54px] sm:min-h-[64px]', '#6AB2EA')}
              </div>
            </div>

            {/* Row C */}
            <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
              <div className="col-span-2">
                {renderZoneButton('C1', 'w-full min-h-[44px] sm:min-h-[46px]', '#F27B21')}
              </div>
              <div className="col-span-4">
                {renderZoneButton('C2', 'w-full min-h-[44px] sm:min-h-[46px]', '#7C4828')}
              </div>
              <div className="col-span-4">
                {renderZoneButton('C3', 'w-full min-h-[44px] sm:min-h-[46px]', '#7C4828')}
              </div>
              <div className="col-span-2">
                {renderZoneButton('C4', 'w-full min-h-[44px] sm:min-h-[46px]', '#F27B21')}
              </div>
            </div>

            {/* Row D */}
            <div className="grid grid-cols-12 gap-1.5 sm:gap-2 pt-0.5">
              <div className="col-span-5">
                {renderZoneButton('D1', 'w-full min-h-[60px] sm:min-h-[72px]', '#C48B5C')}
              </div>
              <div className="col-span-2" aria-hidden="true" />
              <div className="col-span-5">
                {renderZoneButton('D2', 'w-full min-h-[60px] sm:min-h-[72px]', '#C48B5C')}
              </div>
            </div>

            {/* Row E (Grandstand) + CONTROL Booth */}
            <div className="grid grid-cols-12 gap-1 sm:gap-1.5 items-stretch pt-0.5">
              <div className="col-span-2">
                {renderZoneButton('E1', 'w-full min-h-[56px] sm:min-h-[64px]', '#D14845')}
              </div>
              <div className="col-span-2">
                {renderZoneButton('E2', 'w-full min-h-[56px] sm:min-h-[64px]', '#D14845')}
              </div>
              <div className="col-span-4 flex items-center justify-center rounded-md bg-[#7E9EB3] text-[#FFFFFF] text-[10px] sm:text-xs font-bold tracking-wider min-h-[56px] sm:min-h-[64px] select-none">
                {t.controlLabel}
              </div>
              <div className="col-span-2">
                {renderZoneButton('E3', 'w-full min-h-[56px] sm:min-h-[64px]', '#D14845')}
              </div>
              <div className="col-span-2">
                {renderZoneButton('E4', 'w-full min-h-[56px] sm:min-h-[64px]', '#D14845')}
              </div>
            </div>

            {/* Grandstand Seat Side Markers */}
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-wide text-[#2E5570] pt-1 px-0.5">
              <span>{t.grandstandLeft}</span>
              <span>{t.grandstandRight}</span>
            </div>
          </div>

          {/* Pricing Table Legend */}
          <div className="xl:col-span-4 bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 border border-[#CBE6FA] text-[#24435A] self-stretch xl:self-center shadow-xs">
            <h3 className="text-sm font-bold tracking-widest text-center text-[#24435A] pb-3 border-b border-[#CBE6FA]">
              {t.pricingLabel}
            </h3>
            <div className="divide-y divide-[#F5F9FC] pt-2">
              {PRICING_LEGEND.map((tier) => (
                <div
                  key={tier.price}
                  className="py-1.5 flex items-center justify-between gap-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-8 h-5 rounded-sm shrink-0 border border-black/10"
                      style={{ backgroundColor: tier.color }}
                      aria-hidden="true"
                    />
                    <span className="font-mono font-semibold text-[#10141B] tabular-nums">
                      {tier.price} <span className="text-[10px] font-sans font-medium text-[#8294A5]">THB</span>
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[#7897B2]">{tier.zones}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
