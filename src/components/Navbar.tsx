import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Menu, X } from 'lucide-react';
import { getSiteTexts } from '../i18n/translations';
import { useAppContext } from '../context/AppContext';
import type { Language } from '../types/cms';

interface NavbarProps {
  lang: Language;
}

export function Navbar({ lang }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cms } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  const t = getSiteTexts(cms.translations, lang).nav;

  const navItems = [
    { label: t.home, path: `/${lang}`, exact: true },
    { label: t.profile, path: `/${lang}/profile`, exact: false },
    { label: t.schedule, path: `/${lang}/schedule`, exact: false },
    { label: t.achievements, path: `/${lang}/achievements`, exact: false },
    { label: t.songs, path: `/${lang}/songs`, exact: false },
    { label: t.fanMeeting, path: `/${lang}/fan-meeting`, exact: false },
  ];

  const isActive = (path: string, exact: boolean) => {
    if (exact) return location.pathname === path || location.pathname === `${path}/`;
    return location.pathname.startsWith(path);
  };

  const switchLanguage = (targetLang: Language) => {
    if (targetLang === lang) return;
    const rest = location.pathname.replace(/^\/(en|th)(?=\/|$)/, '');
    const nextPath = `/${targetLang}${rest}${location.search}${location.hash}`;
    setMobileOpen(false);
    navigate(nextPath);
  };

  return (
    <header className="md:sticky md:top-0 z-40 bg-[#FFFFFF]/95 border-b border-[#CBE6FA]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to={`/${lang}`}
          onClick={() => setMobileOpen(false)}
          className="text-base sm:text-lg font-semibold tracking-tight text-[#24435A] whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-[#5D8FB5] rounded-sm"
        >
          {cms.settings.brandName}
        </Link>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#5D8FB5] ${
                  active
                    ? 'text-[#24435A] border-[#66A4D4]'
                    : 'text-[#6C869B] border-transparent hover:text-[#24435A] hover:border-[#C6EDD9]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 bg-gradient-to-r from-[#EAF5FF] to-[#E8F8F0] border border-[#CBE6FA] rounded-xl sm:rounded-lg"
          >
            <button
              type="button"
              onClick={() => switchLanguage('th')}
              className={`px-3 sm:px-2.5 py-1.5 min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] text-xs font-semibold sm:font-medium rounded-lg sm:rounded-md transition-all active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'th'
                  ? 'bg-[#FFFFFF] text-[#24435A] shadow-xs'
                  : 'text-[#6C869B] hover:text-[#24435A]'
              }`}
            >
              TH
            </button>
            <button
              type="button"
              onClick={() => switchLanguage('en')}
              className={`px-3 sm:px-2.5 py-1.5 min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] text-xs font-semibold sm:font-medium rounded-lg sm:rounded-md transition-all active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#FFFFFF] text-[#24435A] shadow-xs'
                  : 'text-[#6C869B] hover:text-[#24435A]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#CBE6FA] bg-gradient-to-br from-[#EAF5FF] to-[#E8F8F0] text-[#24435A] hover:from-[#DCEEFF] hover:to-[#DDF3E9] active:scale-[0.96] transition-all cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#CBE6FA] bg-[#FFFFFF] shadow-lg">
          <nav aria-label="Mobile navigation" className="px-4 py-3.5 flex flex-col gap-2">
            {navItems.map((item) => {
              const active = isActive(item.path, item.exact);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 min-h-[48px] flex items-center rounded-xl text-sm font-medium border transition-all active:scale-[0.98] ${
                    active
                      ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border-[#96C8EE] text-[#1D3E53]'
                      : 'bg-[#F2F9FD] border-[#CBE6FA] text-[#24435A] hover:bg-[#E6F3FF]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to={`/${lang}/admin`}
              onClick={() => setMobileOpen(false)}
              className="mt-1 px-4 py-3 min-h-[48px] flex items-center justify-center gap-2 rounded-xl text-sm font-medium border border-[#C6EDD9] bg-[#EEF9F4] text-[#24435A] hover:bg-[#DCF4E8] active:scale-[0.98] transition-all"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
