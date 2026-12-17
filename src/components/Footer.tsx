import { Link } from 'react-router-dom';
import { ExternalLink, Lock, Mail } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getSiteTexts, getTranslationOverride } from '../i18n/translations';
import { isSafeUrl } from '../services/cmsService';
import type { Language } from '../types/cms';

export function Footer({ lang }: { lang: Language }) {
  const { cms } = useAppContext();
  const texts = getSiteTexts(cms.translations, lang);
  const nav = texts.nav;
  const ft = texts.footer;
  const settings = cms.settings;
  const socialsHeading = getTranslationOverride(cms.translations, 'footer.socials', lang, ft.socials);
  const independentNote = getTranslationOverride(
    cms.translations,
    'footer.independentNote',
    lang,
    ft.independentNote
  );

  const links = [
    { label: nav.home, to: `/${lang}` },
    { label: nav.profile, to: `/${lang}/profile` },
    { label: nav.schedule, to: `/${lang}/schedule` },
    { label: nav.achievements, to: `/${lang}/achievements` },
    { label: nav.songs, to: `/${lang}/songs` },
    { label: nav.fanMeeting, to: `/${lang}/fan-meeting` },
  ];

  return (
    <footer className="mt-24 border-t border-[#CBE6FA] bg-gradient-to-b from-[#FFFFFF] via-[#F4FAFF] to-[#ECF9F3]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#CBE6FA]/80">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="text-xl font-semibold tracking-tight text-[#24435A]">
              {settings.brandName}
            </div>
            <p className="text-sm font-medium text-[#5D8FB5]">{settings.fanbaseIdentity[lang]}</p>
            <p className="text-sm text-[#6C869B] leading-relaxed max-w-md">
              {settings.tagline[lang]}
            </p>
            <p className="text-xs text-[#6C869B] leading-relaxed pt-2 max-w-md">
              {settings.disclaimer[lang]}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#24435A]">
              {ft.navigation}
            </h3>
            <ul className="space-y-1.5 sm:space-y-2.5 text-sm">
              {links.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 px-3 sm:px-0 rounded-xl sm:rounded-none bg-[#EAF5FF] sm:bg-transparent border border-[#CBE6FA] sm:border-0 text-[#24435A] sm:text-[#6C869B] hover:text-[#24435A] active:scale-[0.98] transition-all w-full sm:w-auto"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials & Contact Column */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#24435A]">
              {socialsHeading}
            </h3>
            <ul className="space-y-2 sm:space-y-2.5 text-sm">
              {settings.socialLinks.map((soc, idx) =>
                isSafeUrl(soc.url) ? (
                  <li key={`${soc.platform}-${idx}`}>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between sm:justify-start gap-2 min-h-[44px] sm:min-h-0 px-3.5 sm:px-0 rounded-xl sm:rounded-none bg-[#E8F8F0] sm:bg-transparent border border-[#C6EDD9] sm:border-0 text-[#24435A] sm:text-[#6C869B] hover:text-[#24435A] active:scale-[0.98] transition-all w-full sm:w-auto"
                    >
                      <span>
                        {soc.platform} · {soc.handle}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ) : null
              )}
            </ul>
            {settings.contactEmail && (
              <div className="pt-2">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 px-3.5 sm:px-0 rounded-xl sm:rounded-none bg-[#EAF5FF] sm:bg-transparent border border-[#CBE6FA] sm:border-0 text-xs text-[#5D8FB5] hover:text-[#24435A] active:scale-[0.98] transition-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{settings.contactEmail}</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6C869B]">
          <div className="space-y-1">
            <p>{settings.copyrightText}</p>
            <p>{independentNote}</p>
          </div>
          <Link
            to={`/${lang}/admin`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#E8F8F0] sm:bg-[#FFFFFF]/80 border border-[#C6EDD9] text-[#24435A] hover:bg-[#D5F3E5] active:scale-[0.98] transition-all"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{nav.admin}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
