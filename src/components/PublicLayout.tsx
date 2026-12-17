import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Calendar,
  CheckCircle2,
  Home,
  Info,
  Sparkles,
  User,
} from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useAppContext } from '../context/AppContext';
import { getSiteTexts } from '../i18n/translations';
import type { Language } from '../types/cms';

export function PublicLayout({
  lang,
  children,
}: {
  lang: Language;
  children: React.ReactNode;
}) {
  const { cms, loading, error, refreshPublicData, toast } = useAppContext();
  const location = useLocation();
  const texts = getSiteTexts(cms.translations, lang);
  const common = texts.common;
  const nav = texts.nav;

  const mobileBottomItems = [
    {
      label: nav.home,
      shortLabel: nav.mobileHome,
      path: `/${lang}`,
      exact: true,
      icon: Home,
    },
    {
      label: nav.profile,
      shortLabel: nav.mobileProfile,
      path: `/${lang}/profile`,
      exact: false,
      icon: User,
    },
    {
      label: nav.schedule,
      shortLabel: nav.mobileSchedule,
      path: `/${lang}/schedule`,
      exact: false,
      icon: Calendar,
    },
    {
      label: nav.achievements,
      shortLabel: nav.mobileAchievements,
      path: `/${lang}/achievements`,
      exact: false,
      icon: Award,
    },
    {
      label: nav.fanMeeting,
      shortLabel: nav.mobileFanMeeting,
      path: `/${lang}/fan-meeting`,
      exact: false,
      icon: Sparkles,
    },
  ];

  const isRouteActive = (path: string, exact: boolean) => {
    if (exact) return location.pathname === path || location.pathname === `${path}/`;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#EDF7FF] via-[#F4FBF9] to-[#F2F9FD] text-[#24435A] pb-[72px] md:pb-0">
      <Navbar lang={lang} />

      <main className="flex-1">
        {error ? (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
            <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-8 text-center space-y-4">
              <AlertCircle className="w-8 h-8 text-[#7897B2] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#34495E]">{common.error}</p>
              <button
                type="button"
                onClick={() => void refreshPublicData()}
                className="px-5 py-2.5 min-h-[44px] text-sm font-medium rounded-xl bg-[#DCEEFF] text-[#34495E] hover:bg-[#7897B2] hover:text-white active:scale-[0.98] transition-all cursor-pointer"
              >
                {common.retry}
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-8" aria-busy="true">
            <div className="h-[380px] rounded-2xl bg-[#FFFFFF] border border-[#DCEEFF] animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-2xl bg-[#FFFFFF] border border-[#DCEEFF] animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      <Footer lang={lang} />

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#FFFFFF]/96 border-t border-[#CBE6FA] px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(93,143,181,0.10)]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {mobileBottomItems.map((item) => {
            const active = isRouteActive(item.path, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-label={item.label}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 min-h-[48px] rounded-xl text-[11px] font-semibold transition-all active:scale-[0.95] ${
                  active
                    ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] shadow-xs'
                    : 'text-[#6C869B] hover:bg-[#EAF5FF] hover:text-[#24435A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full leading-tight">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 flex items-center justify-center sm:justify-start gap-2.5 px-4 py-3 rounded-xl bg-gradient-to-r from-[#2D5F82] to-[#2F7560] text-white shadow-lg text-sm font-medium"
        >
          {toast.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-[#D5F3E5] shrink-0" />}
          {toast.tone === 'error' && <AlertCircle className="w-4 h-4 text-rose-200 shrink-0" />}
          {toast.tone === 'info' && <Info className="w-4 h-4 text-[#CFE8FF] shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
