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
        <div className="min-h-screen bg-[#0A192F] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#112240] border border-[#233554] rounded-md p-6 space-y-4">
            <h1 className="font-display text-lg font-bold text-[#FACC15]">
              System Notice
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              The portal encountered a permission or data synchronization error. Please reload or sign in again with an authorized Google account.
            </p>
            <p className="text-xs font-mono text-slate-400 break-words bg-[#0A192F] p-3 rounded border border-[#233554]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 text-xs font-semibold bg-[#FACC15] text-[#0A192F] hover:bg-[#EAB308] rounded-md transition-colors"
            >
              Recover View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
