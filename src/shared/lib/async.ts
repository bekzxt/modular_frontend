export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export const toErrorMessage = (error: { message?: string }, fallback = 'Something went wrong') =>
  error.message || fallback;
