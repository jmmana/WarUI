import type { WarElement } from '../../base/war-element.js';
import type { WarTransferList } from './war-transfer-list.js';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';

/** Protected base-class members of WarTransferList used by the split files. */
export interface TransferListHostExtras {
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  render(): WarTransferListTemplateResult;
}

/** WarTransferList as the split files see it. */
export type TransferListHost = WarTransferList & TransferListHostExtras;

/** Gives the split files typed access to the element. */
export function getTransferListHost(element: WarElement): TransferListHost {
  return element as unknown as TransferListHost;
}
