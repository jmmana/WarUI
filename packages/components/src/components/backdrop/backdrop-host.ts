import type { WarElement } from '../../base/war-element.js';
import type { WarBackdrop } from './war-backdrop.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { Hole } from './backdrop-values.js';
import type { WarBackdropState } from './backdrop-types.js';

/** Protected and private members of WarBackdrop used by the split modules. */
export interface BackdropHostExtras {
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  hintOpen: boolean;
  lightDim: number | undefined;
  i18n: LocalizeController;
  shownProgress: number | undefined;
  canCancel: boolean;
  failed: boolean;
  succeeded: boolean;
  liveText: string;
  pendingCount: number;
  phase: WarBackdropState;
  hole: Hole | undefined;
  failedImage: string | undefined;
  loadedImage: string | undefined;
}

/** WarBackdrop as the split modules see it. */
export type BackdropHost = Pick<WarBackdrop, keyof WarBackdrop> & BackdropHostExtras;

/** Gives the split modules typed access to the element. */
export function getBackdropHost(element: WarElement): BackdropHost {
  return element as unknown as BackdropHost;
}
