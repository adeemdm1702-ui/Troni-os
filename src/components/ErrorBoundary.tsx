import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      let friendlyText = 'We could not complete this action right now. Please try reloading.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error && parsed.error.includes('Quota')) {
          friendlyText = 'Database daily usage limit reached. Quota resets automatically at midnight Pacific.';
        } else if (parsed && parsed.error) {
          friendlyText = `Database error (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-[#071B38] text-white flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full border border-[#D9AD70]/30 bg-[#123B70]/30 p-8">
            <div className="flex items-center gap-3 text-[#F58220] mb-4">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h1 className="text-xl font-semibold">Application Error</h1>
            </div>
            <p className="text-sm text-white/80 leading-relaxed mb-6">{friendlyText}</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F58220] text-white text-sm font-medium hover:bg-[#e07115] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
