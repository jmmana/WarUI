// ---------------------------------------------------------------------------
// F06 — Lazy Feature Loading
// ---------------------------------------------------------------------------

export type WarTextAreaLazyFeature =
  'editing' | 'collaboration' | 'import-export' | 'diagnostics';

export interface WarTextAreaLazyFeatureStatus {
  readonly feature: WarTextAreaLazyFeature;
  readonly status: 'idle' | 'loading' | 'loaded' | 'error';
  readonly error?: string;
}

/** Loads an optional heavy feature module via dynamic `import()`. */
export async function loadTextAreaFeatureModule(
  feature: WarTextAreaLazyFeature,
  customLoader?: (feature: string) => Promise<unknown>,
): Promise<unknown> {
  if (typeof customLoader === 'function') {
    return customLoader(feature);
  }
  switch (feature) {
    case 'editing':
      return import('./text-area-editing-helpers.js');
    case 'collaboration':
      return import('./text-area-collaboration-helpers.js');
    case 'import-export':
      return import('./text-area-i18n-helpers.js');
    case 'diagnostics':
      return import('./text-area-reliability-helpers.js');
  }
}

// ---------------------------------------------------------------------------
// F07 — Error Boundaries & Recovery
// ---------------------------------------------------------------------------

export interface WarTextAreaErrorBoundaryState {
  readonly hasError: boolean;
  readonly source: string;
  readonly message: string;
  readonly recoverable: boolean;
  readonly timestamp: number;
  readonly lastGoodValue: string;
  readonly retryCount: number;
}

/** Formats an unknown thrown value into a safe user-facing message. */
export function formatBoundaryError(err: unknown): string {
  if (err instanceof Error && err.message.trim()) return err.message.trim();
  if (typeof err === 'string' && err.trim()) return err.trim();
  return 'Unexpected component error';
}

// ---------------------------------------------------------------------------
// F08 — Safe Input Sanitization
// ---------------------------------------------------------------------------

/** Safely normalizes arbitrary external `value` assignments without throwing. @exception default-path */
export function resolveTextAreaValueInput(raw: unknown): {
  value: string;
  invalidReason: string | null;
} {
  if (raw === null || raw === undefined) {
    return { value: '', invalidReason: null };
  }
  if (typeof raw === 'string') {
    return { value: raw, invalidReason: null };
  }
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) {
      return { value: '', invalidReason: 'Non-finite numeric value' };
    }
    return { value: String(raw), invalidReason: null };
  }
  return {
    value: '',
    invalidReason: 'Unsupported non-string value',
  };
}

/** Safely validates a numeric constraint such as `maxPoints` or `rows`. */
export function resolveNumericConstraint(raw: unknown): {
  value: number | undefined;
  invalidReason: string | null;
} {
  if (raw === null || raw === undefined || raw === '') {
    return { value: undefined, invalidReason: null };
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num) || num < 0) {
    return { value: undefined, invalidReason: 'Invalid negative or NaN limit' };
  }
  return { value: num, invalidReason: null };
}
