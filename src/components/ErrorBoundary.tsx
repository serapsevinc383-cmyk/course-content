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
      message: error.message || 'Beklenmeyen bir uygulama hatası oluştu.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Uygulama Hatası:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Bir işlem sırasında beklenmeyen bir sorun oluştu. Sayfayı yenileyerek tekrar deneyebilirsiniz.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'Bu veri işlemi için yetkiniz bulunmuyor veya oturumunuz doğrulanamadı. Lütfen Google hesabınızla tekrar giriş yapın.';
      }

      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Bir Sorun Oluştu</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-sm font-medium hover:bg-[#0369A1] transition-colors cursor-pointer"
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
