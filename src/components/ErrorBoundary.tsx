import React from 'react';
import { Home } from 'lucide-react';
import { LOGO_DIANI } from '../lib/images';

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
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error) {
    console.error('Application Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC] p-6">
          <div className="max-w-md w-full bg-white border border-[#DCE1EC] rounded-2xl p-8 text-center space-y-4 shadow-sm">
            <img
              src={LOGO_DIANI}
              alt="Diani Sparkles"
              className="w-16 h-16 rounded-full mx-auto object-contain ring-2 ring-[#D49400]/50"
            />
            <h1 className="font-display text-2xl font-semibold text-[#06184B]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4D5975]">
              We hit an unexpected issue while loading this page. Refresh or return home to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#06184B] hover:bg-[#0B256B] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              <Home className="w-4 h-4 text-[#F7C948]" />
              <span>Return home</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
