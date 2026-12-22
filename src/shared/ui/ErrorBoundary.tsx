import { Component, type ReactNode } from 'react';
import { ErrorMessage } from './ErrorMessage';

/**
 * Catches render errors. Needed for lazy pages: if a chunk cannot be downloaded
 * (no connection, new version deployed), React.lazy throws during render.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    // React.lazy remembers a failed import, only a reload can repeat it
    return <ErrorMessage message="Could not open the page" onRetry={() => window.location.reload()} />;
  }
}
