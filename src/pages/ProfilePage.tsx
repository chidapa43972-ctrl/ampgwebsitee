import { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { formatLocalizedDate, getSiteTexts } from '../i18n/translations';
import { SafeImage } from '../components/SafeImage';
import { isSafeUrl } from '../services/cmsService';
import type { Language } from '../types/cms';

export function ProfilePage({ lang }: { lang: Language }) {
  const { cms } = useAppContext();
  const t = getSiteTexts(cms.translations, lang).profile;

  const members = useMemo(
    () => cms.profiles.filter((p) => p.roleType === 'member').sort((a, b) => a.orderIndex - b.orderIndex),
    [cms.profiles]
  );

  const mascot = useMemo(
    () => cms.profiles.find((p) => p.roleType === 'mascot'),
    [cms.profiles]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* Duo Introduction */}
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold text-[#7897B2]">{cms.settings.brandName}</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#34495E]">
          {t.introHeading}
        </h1>
        <p className="text-base text-[#8294A5] leading-relaxed">{t.introBody}</p>
      </header>

      {/* Balanced Two-Member Layout */}
      <section aria-label={t.title} className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {members.map((member, index) => (
          <article
            key={member.id}
            className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-3xl overflow-hidden flex flex-col"
          >
            <div className="bg-[#F5F9FC] overflow-hidden">
              <SafeImage
                src={member.photoUrl}
                alt={member.fullName[lang]}
                className="w-full h-auto block"
                fallbackTitle={member.fullName[lang]}
              />
            </div>

            <div className="p-7 sm:p-9 space-y-7 flex-1 flex flex-col justify-between">
              <div className="space-y-6">
                {/* Identity */}
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#7897B2]">
                    {member.nickname[lang]} · {member.affiliation[lang]}
                  </p>
                  <h2 className="text-2xl font-semibold text-[#34495E]">
                    {member.fullName[lang]}
                  </h2>
                  <p className="text-xs text-[#8294A5]">{member.tagline[lang]}</p>
                </div>

                {/* Biography */}
                <p className="text-sm text-[#34495E]/90 leading-relaxed">{member.bio[lang]}</p>

                {/* Basic Info Grid */}
                <dl className="grid grid-cols-3 gap-4 py-4 border-y border-[#DCEEFF]/70 text-xs">
                  <div>
                    <dt className="text-[#8294A5]">{t.birthDate}</dt>
                    <dd className="font-medium text-[#34495E] mt-1 tabular-nums">
                      {formatLocalizedDate(member.birthDate, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8294A5]">{t.affiliation}</dt>
                    <dd className="font-medium text-[#34495E] mt-1">{member.affiliation[lang]}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8294A5]">{t.debut}</dt>
                    <dd className="font-medium text-[#34495E] mt-1 tabular-nums">
                      {member.debutYear}
                    </dd>
                  </div>
                </dl>

                {/* Interests */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#7897B2]">{t.interests}</h3>
                  <p className="text-sm text-[#34495E]">
                    {member.interests[lang].join(' · ')}
                  </p>
                </div>

                {/* Interesting Facts */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#7897B2]">{t.facts}</h3>
                  <ul className="space-y-1.5 text-sm text-[#8294A5]">
                    {member.facts[lang].map((fact, idx) => (
                      <li key={idx} className="leading-relaxed">
                        — {fact}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Selected Works */}
                {member.selectedWorks.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-[#7897B2]">{t.selectedWorks}</h3>
                    <div className="divide-y divide-[#DCEEFF]/60 border-t border-b border-[#DCEEFF]/60">
                      {member.selectedWorks.map((work, wIdx) => (
                        <div
                          key={wIdx}
                          className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                        >
                          <div>
                            <span className="font-medium text-[#34495E]">
                              {work.title[lang]}
                            </span>
                            <span className="text-xs text-[#8294A5] ml-2">
                              {work.role[lang]}
                            </span>
                          </div>
                          <span className="text-xs font-mono tabular-nums text-[#7897B2] shrink-0">
                            {work.year}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Verified Socials */}
              <div
                className={`pt-4 border-t ${
                  index % 2 === 0 ? 'border-[#DCEEFF]' : 'border-[#DDF3E9]'
                } space-y-2.5`}
              >
                <h3 className="text-xs font-semibold text-[#7897B2]">{t.socials}</h3>
                <div className="flex flex-wrap gap-2.5">
                  {member.socialLinks.map((soc, sIdx) =>
                    isSafeUrl(soc.url) ? (
                      <a
                        key={sIdx}
                        href={soc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-sm font-medium text-[#34495E] hover:bg-[#DCEEFF]/70 hover:text-[#34495E] active:scale-[0.98] transition-all"
                      >
                        <span>
                          {soc.platform}: {soc.handle}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#7897B2]" aria-hidden="true" />
                      </a>
                    ) : null
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Pon Pon Mascot Section */}
      {mascot && (
        <section
          id="pon-pon"
          className="bg-[#FFFFFF] border border-[#DDF3E9] rounded-3xl p-8 sm:p-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4">
              <div className="max-w-[260px] mx-auto rounded-2xl overflow-hidden bg-[#F5F9FC] border border-[#DCEEFF]">
                <SafeImage
                  src={mascot.photoUrl}
                  alt={mascot.fullName[lang]}
                  className="w-full h-auto block"
                  fallbackTitle="Pon Pon"
                />
              </div>
            </div>
            <div className="md:col-span-8 space-y-4">
              <p className="text-xs font-semibold text-[#7897B2]">{t.mascotSection}</p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#34495E]">
                {mascot.fullName[lang]}
              </h2>
              <p className="text-sm text-[#7897B2] font-medium">{mascot.tagline[lang]}</p>
              <p className="text-sm sm:text-base text-[#34495E]/90 leading-relaxed">
                {mascot.bio[lang]}
              </p>
              {mascot.facts[lang].length > 0 && (
                <ul className="space-y-1.5 text-sm text-[#8294A5] pt-2">
                  {mascot.facts[lang].map((fact, idx) => (
                    <li key={idx}>— {fact}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
