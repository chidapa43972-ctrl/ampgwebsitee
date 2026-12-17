import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Calendar,
  CloudUpload,
  FileText,
  Hash,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  LogOut,
  Music,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { AdminAuthScreen } from '../components/admin/AdminAuthScreen';
import {
  AchievementsModule,
  DashboardModule,
  FanMeetingModule,
  GalleryModule,
  HashtagsModule,
  NewsModule,
  ProfilesModule,
  SchedulesModule,
  SettingsModule,
  SongsModule,
  TranslationsModule,
  type AdminModuleId,
} from '../components/admin/AdminEditors';
import { INITIAL_CMS_DATA } from '../constants/cmsSeed';
import {
  fetchAdminFirebaseCms,
  saveAllCmsToFirebase,
  saveFirebaseCollection,
} from '../services/firebaseCmsService';
import type { CmsDatabase, Language } from '../types/cms';

const MODULES: {
  id: AdminModuleId;
  labelEn: string;
  labelTh: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', labelEn: 'Dashboard', labelTh: 'ภาพรวมแอดมิน', icon: LayoutDashboard },
  { id: 'translations', labelEn: 'All Site Texts', labelTh: 'แก้ไขข้อความทั้งหมด', icon: Languages },
  { id: 'settings', labelEn: 'Website Settings', labelTh: 'ตั้งค่าเว็บไซต์ & แบนเนอร์', icon: Settings },
  { id: 'news', labelEn: 'News Management', labelTh: 'ข่าวสารและประกาศ', icon: FileText },
  { id: 'profiles', labelEn: 'Profile Management', labelTh: 'ประวัติสมาชิก & มาสคอต', icon: Users },
  { id: 'schedules', labelEn: 'Schedule Management', labelTh: 'ตารางงานและกิจกรรม', icon: Calendar },
  { id: 'hashtags', labelEn: 'Hashtag & Keyword', labelTh: 'แฮชแท็ก & คีย์เวิร์ด', icon: Hash },
  { id: 'achievements', labelEn: 'Achievements', labelTh: 'ผลงานและรางวัล', icon: Award },
  { id: 'songs', labelEn: 'Songs & Music', labelTh: 'เพลงของทั้งคู่', icon: Music },
  { id: 'fan-meeting', labelEn: 'Fan Meeting & Venue', labelTh: 'แฟนมีตติ้ง & ผังที่นั่ง', icon: Sparkles },
  { id: 'gallery', labelEn: 'Gallery Management', labelTh: 'แกลเลอรีรูปภาพ', icon: ImageIcon },
];

export function AdminPage({ lang }: { lang: Language }) {
  const {
    authReady,
    firebaseUser,
    isFirebaseAdmin,
    signOutAdmin,
    dataMode,
    refreshPublicData,
    showToast,
    toast,
  } = useAppContext();
  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [adminCms, setAdminCms] = useState<CmsDatabase | null>(null);
  const [isSeeded, setIsSeeded] = useState<boolean>(false);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const savingCollectionRef = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();

  const loadAdmin = useCallback(async () => {
    setLoadingAdmin(true);
    try {
      const res = await fetchAdminFirebaseCms();
      setAdminCms(res.data);
      setIsSeeded(res.isSeeded);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load admin data from Firebase.',
        'error'
      );
    } finally {
      setLoadingAdmin(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authReady && firebaseUser && isFirebaseAdmin) {
      void loadAdmin();
    }
  }, [authReady, firebaseUser, isFirebaseAdmin, loadAdmin]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#EDF7FF] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-48 rounded-3xl bg-white border border-[#CBE6FA] animate-pulse" />
      </div>
    );
  }

  if (!firebaseUser || !isFirebaseAdmin) {
    return <AdminAuthScreen lang={lang} />;
  }

  const handleSaveAllToCloud = async () => {
    if (!adminCms) return;
    setSavingAll(true);
    try {
      const updated = await saveAllCmsToFirebase(adminCms);
      setAdminCms(updated);
      setIsSeeded(true);
      await refreshPublicData();
      showToast(
        lang === 'th'
          ? 'บันทึกข้อมูลเก่าและรายการทั้งหมดลง Firebase ถาวรเรียบร้อยแล้ว'
          : 'All restored content has been permanently saved to Firebase.'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save to Firebase failed', 'error');
    } finally {
      setSavingAll(false);
    }
  };

  const handleSaveCollection = async <K extends keyof CmsDatabase>(
    key: K,
    value: CmsDatabase[K]
  ) => {
    if (savingCollectionRef.current) return;
    savingCollectionRef.current = true;
    try {
      let updated: CmsDatabase;
      if (!isSeeded && adminCms) {
        const merged: CmsDatabase = {
          ...adminCms,
          [key]: value,
        };
        updated = await saveAllCmsToFirebase(merged);
        setIsSeeded(true);
      } else {
        updated = await saveFirebaseCollection(key, value);
      }
      setAdminCms(updated);
      await refreshPublicData();
      showToast(
        lang === 'th'
          ? 'บันทึกการแก้ไขลง Firebase ถาวรเรียบร้อยแล้ว'
          : 'Saved changes permanently to Firebase.'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      savingCollectionRef.current = false;
    }
  };

  const handleResetSeed = async () => {
    try {
      const updated = await saveAllCmsToFirebase(structuredClone(INITIAL_CMS_DATA));
      setAdminCms(updated);
      setIsSeeded(true);
      await refreshPublicData();
      showToast(
        lang === 'th'
          ? 'กู้คืนและบันทึกข้อมูลต้นฉบับทั้งหมดลง Firebase เรียบร้อยแล้ว'
          : 'Restored and saved baseline dataset to Firebase.'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed', 'error');
    }
  };

  const switchLang = (nextLang: Language) => {
    if (nextLang === lang) return;
    const rest = location.pathname.replace(/^\/(en|th)(?=\/|$)/, '');
    navigate(`/${nextLang}${rest}`);
  };

  const currentMod = MODULES.find((m) => m.id === activeModule);
  const currentModuleTitle = currentMod
    ? lang === 'th'
      ? currentMod.labelTh
      : currentMod.labelEn
    : 'Dashboard';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EDF7FF] via-[#F4FBF9] to-[#F2F9FD] text-[#24435A] flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-[260px] bg-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-[#CBE6FA] shrink-0 flex flex-col justify-between">
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-base font-semibold text-[#24435A]">ALMONDPROGRESS</div>
              <div className="text-[11px] text-[#5D8FB5]">Admin Studio</div>
            </div>
            <Link
              to={`/${lang}`}
              className="text-xs font-medium text-[#5D8FB5] hover:text-[#24435A]"
            >
              View Site →
            </Link>
          </div>

          <nav
            aria-label="Admin modules"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1"
          >
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModule(mod.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] text-[#1D3E53] font-semibold'
                      : 'text-[#6C869B] hover:bg-[#EAF5FF] hover:text-[#24435A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{lang === 'th' ? mod.labelTh : mod.labelEn}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#DCEEFF] space-y-2">
          {firebaseUser.email && (
            <div className="px-2 text-[11px] text-[#6C869B] truncate" title={firebaseUser.email}>
              {firebaseUser.email}
            </div>
          )}
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#8294A5] hover:bg-[#F5F9FC] hover:text-[#34495E] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'th' ? 'ออกจากระบบ' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#FFFFFF] border-b border-[#DCEEFF] px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-sm font-semibold text-[#34495E]">
            Admin / <span className="text-[#7897B2]">{currentModuleTitle}</span>
          </div>
          <div className="inline-flex items-center p-0.5 bg-[#F5F9FC] border border-[#DCEEFF] rounded-lg">
            <button
              type="button"
              onClick={() => switchLang('th')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                lang === 'th' ? 'bg-[#FFFFFF] text-[#34495E] shadow-xs' : 'text-[#8294A5]'
              }`}
            >
              TH
            </button>
            <button
              type="button"
              onClick={() => switchLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                lang === 'en' ? 'bg-[#FFFFFF] text-[#34495E] shadow-xs' : 'text-[#8294A5]'
              }`}
            >
              EN
            </button>
          </div>
        </header>

        <main className="p-6 max-w-5xl w-full space-y-6">
          {!loadingAdmin && adminCms && !isSeeded && (
            <div className="bg-gradient-to-r from-[#CBE6FF] via-[#E1F4FC] to-[#CEF2E2] border border-[#7FBBE8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-semibold text-[#1D3E53]">
                  {lang === 'th'
                    ? 'ข้อมูลเก่าที่กู้คืนไว้พร้อมบันทึกถาวรลง Firebase แล้ว'
                    : 'Restored dataset is ready to save permanently to Firebase'}
                </div>
                <p className="text-xs text-[#24435A]/85 leading-relaxed">
                  {lang === 'th'
                    ? 'กดปุ่มด้านขวาเพื่อบันทึกโปรไฟล์ ข่าวสาร ตารางงาน ผลงานทั้ง 6 รายการ เพลงทั้ง 3 เพลง แฟนมีตติ้ง และข้อความทั้งหมดลงฐานข้อมูลถาวร (ข้อมูลจะไม่หายอีกแม้รีสตาร์ทหรือ Deploy ใหม่)'
                    : 'Click to persist all restored profiles, news, schedules, 6 achievements, 3 songs, fan meeting info, and custom texts to Firebase Firestore.'}
                </p>
              </div>
              <button
                type="button"
                disabled={savingAll}
                onClick={() => void handleSaveAllToCloud()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#24435A] text-white text-xs font-semibold hover:bg-[#1B3447] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
              >
                <CloudUpload className="w-4 h-4" />
                <span>
                  {savingAll
                    ? lang === 'th'
                      ? 'กำลังบันทึก...'
                      : 'Saving...'
                    : lang === 'th'
                      ? 'บันทึกข้อมูลเก่าทั้งหมดลง Firebase'
                      : 'Save All Data to Firebase'}
                </span>
              </button>
            </div>
          )}

          {loadingAdmin || !adminCms ? (
            <div className="h-56 rounded-2xl bg-[#FFFFFF] border border-[#DCEEFF] animate-pulse" />
          ) : (
            <>
              {activeModule === 'dashboard' && (
                <DashboardModule
                  cms={adminCms}
                  dataMode={dataMode}
                  onNavigate={setActiveModule}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'news' && (
                <NewsModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'profiles' && (
                <ProfilesModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'schedules' && (
                <SchedulesModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'hashtags' && (
                <HashtagsModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'achievements' && (
                <AchievementsModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'songs' && (
                <SongsModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'fan-meeting' && (
                <FanMeetingModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'gallery' && (
                <GalleryModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'translations' && (
                <TranslationsModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                />
              )}
              {activeModule === 'settings' && (
                <SettingsModule
                  cms={adminCms}
                  token={firebaseUser.uid}
                  lang={lang}
                  dataMode={dataMode}
                  onSaveCollection={handleSaveCollection}
                  onResetSeed={handleResetSeed}
                  onNavigate={setActiveModule}
                />
              )}
            </>
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-gradient-to-r from-[#2D5F82] to-[#2F7560] text-white text-sm font-medium shadow-lg"
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
