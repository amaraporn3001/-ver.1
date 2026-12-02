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
    let displayMsg = error.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        displayMsg = parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: displayMsg };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                error
              </span>
            </div>
            <h1 className="font-headline text-token-headline-md text-light-on-surface">
              เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล
            </h1>
            <p className="text-token-body-md text-light-on-surface-variant break-words w-full">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                refresh
              </span>
              <span>โหลดหน้าใหม่</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
