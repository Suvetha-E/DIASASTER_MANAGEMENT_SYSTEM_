import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render shows the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // You could log the error to an external service here
    console.error("Tactical HUD Crash:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.href = "/"; // Force a clean state return
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center bg-slate-950 border-2 border-dashed border-red-500/30 rounded-2xl m-6 animate-fade-in">
          <div className="text-center p-8 space-y-4">
            <div className="text-5xl">📡</div>
            <h2 className="text-2xl font-black text-red-500 uppercase tracking-tighter">
              Signal Interrupted
            </h2>
            <p className="text-gray-400 text-sm max-w-xs mx-auto font-medium">
              The dashboard encountered a data synchronization error. This usually happens during high-traffic emergency updates.
            </p>
            <button 
              onClick={this.handleReset}
              className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase rounded-full transition-all shadow-lg shadow-red-900/40"
            >
              Re-initialize HUD
            </button>
          </div>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;