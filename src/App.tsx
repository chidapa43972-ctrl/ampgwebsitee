/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, detectDefaultLanguage } from './context/AppContext';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { SchedulePage } from './pages/SchedulePage';
import { AchievementsPage } from './pages/AchievementsPage';
import { FanMeetingPage } from './pages/FanMeetingPage';
import { SongsPage } from './pages/SongsPage';
import { AdminPage } from './pages/AdminPage';
import type { Language } from './types/cms';

function ScrollAndLangSync({ lang }: { lang?: Language }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (lang) {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function LanguageRoutes({ lang }: { lang: Language }) {
  return (
    <>
      <ScrollAndLangSync lang={lang} />
      <Routes>
        <Route
          index
          element={
            <PublicLayout lang={lang}>
              <HomePage lang={lang} />
            </PublicLayout>
          }
        />
        <Route
          path="profile"
          element={
            <PublicLayout lang={lang}>
              <ProfilePage lang={lang} />
            </PublicLayout>
          }
        />
        <Route
          path="schedule"
          element={
            <PublicLayout lang={lang}>
              <SchedulePage lang={lang} />
            </PublicLayout>
          }
        />
        <Route
          path="achievements"
          element={
            <PublicLayout lang={lang}>
              <AchievementsPage lang={lang} />
            </PublicLayout>
          }
        />
        <Route
          path="songs"
          element={
            <PublicLayout lang={lang}>
              <SongsPage lang={lang} />
            </PublicLayout>
          }
        />
        <Route
          path="fan-meeting"
          element={
            <PublicLayout lang={lang}>
              <FanMeetingPage lang={lang} />
            </PublicLayout>
          }
        />
        <Route path="admin" element={<AdminPage lang={lang} />} />
        <Route path="*" element={<Navigate to={`/${lang}`} replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  const defaultLang = detectDefaultLanguage();

  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to={`/${defaultLang}`} replace />} />
            <Route path="/en/*" element={<LanguageRoutes lang="en" />} />
            <Route path="/th/*" element={<LanguageRoutes lang="th" />} />
            <Route path="*" element={<Navigate to={`/${defaultLang}`} replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
