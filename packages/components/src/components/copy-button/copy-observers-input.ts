import { SharedObserverPools, type WarCopyObserverStats } from './copy-resource-registry.js';

export const sharedCopyObservers = new SharedObserverPools();


/** Gets shared copy observer stats. */
export function getSharedCopyObserverStats(): WarCopyObserverStats {
  return sharedCopyObservers.stats();
}


// ---- F06: Lazy loading of features ------------------------------------------

export type WarCopyFeatureState = 'idle' | 'loading' | 'loaded' | 'fallback';


export interface WarCopyLazyLoadDetail {
  feature: string;
  state: WarCopyFeatureState;
  error?: unknown;
}


export interface WarCopyLazyFeatureResult {
  loaded: boolean;
  fallback: boolean;
  module?: unknown;
  error?: unknown;
}


export class CopyLazyFeatureManager {
  private readonly states = new Map<string, WarCopyFeatureState>();
  private readonly loaded = new Map<string, unknown>();
  private readonly inflight = new Map<
    string,
    Promise<WarCopyLazyFeatureResult>
  >();

  getState(feature: string): WarCopyFeatureState {
    return this.states.get(feature) ?? 'idle';
  }

  getAllStates(): Record<string, WarCopyFeatureState> {
    return Object.fromEntries(this.states.entries());
  }

  async load(
    feature: string,
    loader: (name: string) => Promise<unknown>,
    onStateChange?: (detail: WarCopyLazyLoadDetail) => void,
  ): Promise<WarCopyLazyFeatureResult> {
    if (this.loaded.has(feature)) {
      return {
        loaded: true,
        fallback: false,
        module: this.loaded.get(feature),
      };
    }
    const existing = this.inflight.get(feature);
    if (existing) return existing;

    this.states.set(feature, 'loading');
    onStateChange?.({ feature, state: 'loading' });

    const task = Promise.resolve()
      .then(() => loader(feature))
      .then((mod): WarCopyLazyFeatureResult => {
        this.loaded.set(feature, mod);
        this.states.set(feature, 'loaded');
        onStateChange?.({ feature, state: 'loaded' });
        return { loaded: true, fallback: false, module: mod };
      })
      .catch((error: unknown): WarCopyLazyFeatureResult => {
        this.states.set(feature, 'fallback');
        onStateChange?.({ feature, state: 'fallback', error });
        return { loaded: false, fallback: true, error };
      })
      .finally(() => {
        this.inflight.delete(feature);
      });

    this.inflight.set(feature, task);
    return task;
  }

  reset(): void {
    this.states.clear();
    this.loaded.clear();
    this.inflight.clear();
  }
}


/** Default built-in lazy feature loader for rare optional copy-button features. */
export function getDefaultLazyFeatureLoader(
  feature: string,
): Promise<{ name: string; ready: boolean }> {
  const known = new Set(['export', 'formatter', 'diagnostics', 'preview-rich']);
  if (!known.has(feature)) {
    return Promise.reject(new Error(`Unknown lazy feature: ${feature}`));
  }
  return Promise.resolve({ name: feature, ready: true });
}


// ---- F07: Error boundaries and recovery -------------------------------------

export interface WarCopyErrorBoundaryState {
  hasError: boolean;
  source: string;
  message: string;
  error?: unknown;
  lastGoodValue: string;
  retryCount: number;
  timestamp: number;
}


export interface WarCopyBoundaryErrorDetail {
  source: string;
  message: string;
  error?: unknown;
  lastGoodValue: string;
  retryCount: number;
}


/** Creates initial error boundary state. */
export function createInitialErrorBoundaryState(): WarCopyErrorBoundaryState {
  return {
    hasError: false,
    source: '',
    message: '',
    lastGoodValue: '',
    retryCount: 0,
    timestamp: 0,
  };
}


// ---- F08: Data state validation ---------------------------------------------

export type WarCopyDataState =
  'ready' | 'empty' | 'loading' | 'partial' | 'invalid';


/**
 * Safely validates arbitrary input without ever throwing on null, undefined,
 * NaN, Infinity or extreme values.
 */
export function computeInputValidation(value: unknown): {
  valid: boolean;
  empty: boolean;
  text: string;
  reason?: string;
} {
  if (value === null || value === undefined) {
    return { valid: true, empty: true, text: '' };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return applyValidateCopyInput();
    }
    return { valid: true, empty: false, text: String(value) };
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return { valid: true, empty: trimmed.length === 0, text: value };
  }
  if (typeof value === 'boolean' || typeof value === 'bigint') {
    return { valid: true, empty: false, text: String(value) };
  }
  try {
    const serialized = JSON.stringify(value);
    if (serialized === undefined) {
      return {
        valid: false,
        empty: false,
        text: '',
        reason: 'Unserializable value',
      };
    }
    return {
      valid: true,
      empty: serialized === '{}' || serialized === '[]',
      text: serialized,
    };
  } catch {
    return {
      valid: false,
      empty: false,
      text: '',
      reason: 'Circular or invalid object',
    };
  }
}

/** Applies validate copy input for validateCopyInput. */
function applyValidateCopyInput(): { valid: boolean; empty: boolean; text: string; reason?: string; } {
  return {
    valid: false,
    empty: false,
    text: '',
    reason: 'Non-finite number',
  };
}
