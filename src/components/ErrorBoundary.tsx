import { Component, type ErrorInfo, type ReactNode } from 'react';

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
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#14171F] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-white border border-[#0B162B]/15 p-8">
            <p className="text-xs tracking-[0.18em] uppercase text-[#C8A258] font-semibold mb-2">
              Atharv Buildcon Group
            </p>
            <h2 className="font-display text-3xl text-[#0B162B] mb-3">
              Something needs attention
            </h2>
            <p className="text-sm text-[#14171F]/75 leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#0B162B] text-white text-sm font-medium hover:bg-[#162749] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
