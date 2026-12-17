import type { WarElement } from '../../base/war-element.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import type { PropertyValues, TemplateResult } from 'lit';

/** Protected and private members of WarCascadingSelect used by the split modules. */
export interface CascadingSelectHostExtras {
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  render(): TemplateResult;
}

/** WarCascadingSelect as the split modules see it. */
export type CascadingSelectHost = Pick<WarCascadingSelect, keyof WarCascadingSelect> & CascadingSelectHostExtras;

/** Gives the split modules typed access to the element. */
export function getCascadingSelectHost(element: WarElement): CascadingSelectHost {
  return element as unknown as CascadingSelectHost;
}
