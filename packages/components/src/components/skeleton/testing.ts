import type { WarSkeleton } from './war-skeleton.js';

/** Test driver for a `<war-skeleton>`; reads `aria-busy` and `data-war-*`, never internal selectors. */
export interface WarSkeletonDriver {
  /** Whether placeholders are being shown, read from `data-war-loading`. */
  isLoading(): boolean;
  /** The variant, read from `data-war-variant`. */
  getVariant(): string;
  /** Number of text lines the skeleton renders. */
  getLineCount(): number;
  /** Whether `aria-busy` is `true` on the host. */
  isAriaBusy(): boolean;
  /** Sets `loading` and resolves after the render. */
  setLoading(value: boolean): Promise<void>;
}

/** Wraps a `<war-skeleton>` in a driver that works with Vitest, Jest, Playwright and Cypress alike. */
export function createSkeletonDriver(skeleton: WarSkeleton): WarSkeletonDriver {
  return {
    isLoading: () => skeleton.getAttribute('data-war-loading') === 'true',
    getVariant: () => skeleton.getAttribute('data-war-variant') ?? 'text',
    getLineCount: () => skeleton.getLineCount(),
    isAriaBusy: () => skeleton.getAttribute('aria-busy') === 'true',
    async setLoading(value) {
      skeleton.loading = value;
      await skeleton.updateComplete;
    },
  };
}
