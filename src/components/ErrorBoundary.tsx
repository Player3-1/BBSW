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
      message: error?.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Uygulama hatası yakalandı:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bss-honeycomb-bg p-6 text-center">
          <div className="max-w-md rounded-3xl border-[4px] border-[#14100c] bss-wood-frame p-6 space-y-4">
            <div className="text-4xl">🐝</div>
            <h1 className="font-display text-xl font-bold text-[#ffe259] bss-cartoon-stroke-sm">
              Bir Sorun Oluştu
            </h1>
            <p className="text-xs font-bold text-amber-100/90 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bss-gloss w-full rounded-2xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2.5 font-display text-sm font-bold text-white"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
