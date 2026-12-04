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
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#050E1D] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] p-6 space-y-4">
            <h1 className="font-serif text-xl font-semibold text-[#FACC15]">
              System Notice
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              The portal encountered a permission or data synchronization error. Please reload or sign in again with an authorized Google account.
            </p>
            <p className="text-xs font-mono text-slate-400 break-words bg-[#050E1D] p-3 rounded-[2px] border border-[#1C345E]">
              {this.state.message}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-xs font-semibold bg-[#FACC15] text-[#050E1D] hover:bg-[#EAB308] rounded-[2px] transition-colors"
              >
                Reload Portal
              </button>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2 text-xs font-medium text-slate-200 bg-[#09172E] border border-[#1C345E] hover:border-[#FACC15] rounded-[2px] transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
