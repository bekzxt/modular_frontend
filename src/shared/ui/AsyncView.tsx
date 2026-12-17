import type { ReactNode } from 'react';
import type { AsyncStatus } from '@/shared/lib/async';
import { ErrorMessage } from './ErrorMessage';
import { Spinner } from './Spinner';

interface AsyncViewProps {
  status: AsyncStatus;
  error: string | null;
  // true when there is something to show already (e.g. data from a previous request)
  hasData: boolean;
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * Renders loading / error / content states in one place, so every
 * container handles async data the same way.
 * If data is already loaded, a refresh does not hide it behind a spinner.
 */
export function AsyncView({ status, error, hasData, onRetry, children }: AsyncViewProps) {
  if (!hasData) {
    if (status === 'failed') return <ErrorMessage message={error} onRetry={onRetry} />;
    if (status === 'loading' || status === 'idle') return <Spinner />;
  }

  return (
    <>
      {status === 'failed' && <ErrorMessage message={error} onRetry={onRetry} />}
      {children}
    </>
  );
}
