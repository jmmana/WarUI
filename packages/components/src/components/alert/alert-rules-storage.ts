import type { ReactiveControllerHost } from 'lit';
import { RulesController } from './alert-rules-controller.js';

/** Minimal external store contract. */
export interface WarAlertStore {
  getState(): unknown;
  subscribe(listener: () => void): () => void;
}

/** What a store selector may drive. */
export interface WarAlertSelection {
  visible?: boolean;
  severity?: string;
  heading?: string;
  description?: string;
}

export interface RulesHost extends ReactiveControllerHost, HTMLElement {
  open: boolean;
  severity: string | undefined;
  heading: string;
  description: string;
  when: boolean | undefined;
  visible: boolean | undefined;
  suppressible: boolean;
  suppressionKey: string;
  visibleFrom: string;
  visibleUntil: string;
  now: (() => number) | undefined;
  maxShows: number;
  frequency: number;
  escalateAfter: number;
  escalatedSeverity: string;
  store: WarAlertStore | undefined;
  select: ((state: unknown) => WarAlertSelection) | undefined;
  group: string;
  groupPolicy: 'all' | 'first' | 'highest-severity';
  deferUntil: 'none' | 'idle' | 'interaction' | 'custom';
  deferCondition: (() => boolean) | undefined;
  syncAcrossTabs: boolean;
  broadcastKey: string;
  featureFlag: string;
  experimentVariant: string;
  flagProvider:
    | ((flag: string) => boolean | string | Promise<boolean | string>)
    | undefined;
  flagFallback: boolean;
  emitRule(name: 'escalate', detail: { severity: string }): void;
  dismiss(): boolean;
  show(): void;
}

export const RANK: Record<string, number> = {
  error: 4,
  warning: 3,
  success: 2,
  info: 1,
  neutral: 0,
};

export const groups = new Map<string, Set<RulesController>>();

/** Gets storage. */
export function getStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Gets value. */
export const getValue = (key: string): string | null => {
  try {
    return getStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

/** Applies write. */
export const applyWrite = (key: string, value: string | null): void => {
  try {
    if (value === null) getStorage()?.removeItem(key);
    else getStorage()?.setItem(key, value);
  } catch {
    /* storage may be unavailable */
  }
};
