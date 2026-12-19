import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while communicating with the database.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed.error?.includes('Quota exceeded')) {
          friendly =
            'Daily database quota was exceeded. Free-tier quota resets daily at midnight Pacific.';
        } else if (parsed.error) {
          friendly = parsed.error;
        }
      } catch {
        friendly = this.state.message;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5FAFD] p-6">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE8EF] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF2F2] text-[#B42323]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
              Unexpected Application Error
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6475]">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0D7F87] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
