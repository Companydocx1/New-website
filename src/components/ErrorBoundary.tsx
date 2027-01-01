import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendly = `Database access error: ${parsed.error}`;
        }
      } catch {
        // Keep raw message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--surface-subtle)] px-4">
          <div className="max-w-lg w-full bg-white border border-[var(--surface-border)] p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed break-words">
              {friendly}
            </p>
            <button
              onClick={() => window.location.assign('/')}
              className="px-6 py-2.5 text-sm font-medium bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors cursor-pointer"
            >
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
