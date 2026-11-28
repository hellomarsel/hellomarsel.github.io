import { AlertCircle } from './icons';
import { Component, ErrorInfo, ReactNode } from 'react';
import type { Language } from '../../types/content';

// Error Boundary Component
export class ErrorBoundary extends Component<{ children: ReactNode; lang?: Language }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode; lang?: Language }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong.";
      try {
        const parsedError = JSON.parse(this.state.error?.message || "");
        if (parsedError.error) errorMessage = parsedError.error;
      } catch {
        if (this.state.error?.message) errorMessage = this.state.error.message;
      }

      return (
        <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center p-6 text-center">
          <div className="max-w-md">
            <AlertCircle size={48} className="mx-auto mb-6 text-white/40" />
            <h2 className="text-2xl font-bold mb-4 uppercase tracking-tightest">{this.props.lang === 'RU' ? 'Не удалось открыть страницу' : 'Application Error'}</h2>
            <p className="text-white/60 mb-8 font-light">{this.props.lang === 'RU' ? 'Обновите страницу. Если ошибка повторится, попробуйте зайти позже.' : errorMessage}</p>
            <button 
              onClick={() => {
                try {
                  window.location.reload();
                } catch (e) {
                  console.error("Failed to reload page inside sandboxed context.", e);
                }
              }}
              className="px-8 py-3 bg-white text-black rounded-full font-bold uppercase tracking-widest text-xs hover:bg-zinc-200 transition-all"
            >
              {this.props.lang === 'RU' ? 'Обновить страницу' : 'Reload Application'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
