import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let parsedError = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          parsedError = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'unknown'})`;
        }
      } catch {
        // plain text message
      }

      return (
        <div className="min-h-screen bg-[#FFFBF0] text-[#0F3D2E] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-[24px] p-8 border border-[#C9A86A]/25 shadow-xl text-center">
            <div className="w-12 h-12 rounded-full bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center mx-auto font-display text-xl">
              ✦
            </div>
            <h1 className="font-display text-2xl font-semibold mt-4">Something went wrong</h1>
            <p className="text-xs text-[#8B7355] mt-2 leading-5 break-words">{parsedError}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#0F3D2E] text-white rounded-full px-6 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] transition"
            >
              Reload Rosette Bazaar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
