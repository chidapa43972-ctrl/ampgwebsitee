import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EDF7FF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#CBE6FA] rounded-3xl p-8 text-center space-y-4 shadow-xs">
            <h1 className="text-xl font-semibold text-[#24435A]">
              เกิดข้อผิดพลาดในการโหลดข้อมูล / Something went wrong
            </h1>
            <p className="text-sm text-[#6C869B] break-words">
              {this.state.message.startsWith('{')
                ? 'ไม่สามารถเข้าถึงฐานข้อมูลได้ กรุณารีเฟรชหน้าเว็บหรือเข้าสู่ระบบแอดมินใหม่อีกครั้ง'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-sm font-semibold cursor-pointer"
            >
              รีเฟรชหน้าเว็บ / Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
