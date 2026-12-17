import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Cloud, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { Language } from '../../types/cms';

interface AdminAuthScreenProps {
  lang: Language;
  onAuthenticated?: (token: string) => void;
}

export function AdminAuthScreen({ lang }: AdminAuthScreenProps) {
  const { authReady, firebaseUser, isFirebaseAdmin, signInAdminWithGoogle, signOutAdmin } =
    useAppContext();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign in failed';
      if (msg.includes('popup-closed-by-user')) {
        setError(
          lang === 'th'
            ? 'หน้าต่างเข้าสู่ระบบถูกปิดก่อนเสร็จสิ้น กรุณาลองใหม่อีกครั้ง'
            : 'Sign-in popup was closed before completing. Please try again.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSwitchAccount = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signOutAdmin();
      await signInAdminWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to switch account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EDF7FF] via-[#F4FBF9] to-[#E6F7F0] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#CBE6FA] rounded-3xl p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between">
          <Link
            to={`/${lang}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5D8FB5] hover:text-[#24435A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'th' ? 'กลับหน้าหลัก' : 'Back to Site'}</span>
          </Link>
          <span className="text-xs font-semibold text-[#24435A]">ALMONDPROGRESS</span>
        </div>

        <div className="space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#CBE6FF] to-[#CEF2E2] text-[#1D3E53] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-semibold text-[#34495E]">
            {lang === 'th' ? 'เข้าสู่ระบบจัดการแอดมิน' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="text-sm text-[#6C869B] leading-relaxed">
            {lang === 'th'
              ? 'เข้าสู่ระบบด้วยบัญชี Google ผู้ดูแลเว็บ เพื่อจัดการเนื้อหาและบันทึกข้อมูลถาวรบนฐานข้อมูล Firebase'
              : 'Sign in with your authorized administrator Google account to manage and permanently save website content to Firebase.'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
          >
            {error}
          </div>
        )}

        {!authReady ? (
          <div className="h-12 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] animate-pulse" />
        ) : firebaseUser && !isFirebaseAdmin ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="font-semibold">
                {lang === 'th'
                  ? 'บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแลระบบ'
                  : 'This Google account is not authorized as an admin'}
              </div>
              <p className="text-amber-800/90">
                {lang === 'th'
                  ? `เข้าสู่ระบบด้วย: ${firebaseUser.email || 'ไม่ทราบอีเมล'} กรุณาเปลี่ยนไปใช้บัญชี Google ของแอดมิน`
                  : `Signed in as ${firebaseUser.email || 'unknown'}. Please switch to the authorized administrator Google account.`}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={handleSwitchAccount}
                className="flex-1 py-3 px-4 min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-sm font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] disabled:opacity-50 cursor-pointer"
              >
                {lang === 'th' ? 'เปลี่ยนบัญชี Google' : 'Switch Google Account'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void signOutAdmin()}
                className="px-4 py-3 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] text-xs font-medium hover:bg-[#EAF5FF] cursor-pointer inline-flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span>{lang === 'th' ? 'ออก' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 px-4 min-h-[46px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-sm font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2.5"
          >
            <Cloud className="w-4 h-4" />
            <span>
              {submitting
                ? lang === 'th'
                  ? 'กำลังเข้าสู่ระบบ...'
                  : 'Signing in...'
                : lang === 'th'
                  ? 'เข้าสู่ระบบแอดมินด้วย Google'
                  : 'Sign In with Google'}
            </span>
          </button>
        )}

        <div className="pt-3 border-t border-[#DCEEFF] flex items-center gap-2 text-xs text-[#6C869B]">
          <ShieldCheck className="w-4 h-4 text-[#5D8FB5] shrink-0" />
          <span>
            {lang === 'th'
              ? 'เชื่อมต่อฐานข้อมูล Firebase Firestore ถาวร — ข้อมูลที่บันทึกจะไม่หายเมื่อรีสตาร์ทหรือ Deploy ใหม่'
              : 'Backed by persistent Firebase Firestore — saved edits remain intact across restarts and deployments.'}
          </span>
        </div>
      </div>
    </div>
  );
}
