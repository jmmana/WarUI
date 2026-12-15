import type { WarDataViewError } from './types.js';

/** Any thrown value as a `WarDataViewError`: status, code and whether a retry may help. */
export const normalizeError = (cause: unknown): WarDataViewError => {
  const value =
    cause && typeof cause === 'object'
      ? (cause as Record<string, unknown>)
      : {};
  const status = typeof value.status === 'number' ? value.status : undefined;
  return {
    message: typeof value.message === 'string' ? value.message : String(cause),
    ...(status === undefined ? {} : { status }),
    ...(typeof value.code === 'string' ? { code: value.code } : {}),
    cause,
    retryable:
      status === undefined || status === 408 || status === 429 || status >= 500,
  };
};
