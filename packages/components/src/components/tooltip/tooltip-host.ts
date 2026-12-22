import type { WarElement } from '../../base/war-element.js';
import type { WarTooltip } from './war-tooltip.js';
import type { PropertyValues } from 'lit';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { CollapseText } from '../collapse/collapse-locale.js';

/** Protected members of WarTooltip used by the split files. */
export interface TooltipHostExtras {
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  catalog: Messages;
  localize: CollapseText;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  willUpdate(changes: PropertyValues<this>): void;
  updated(changes: PropertyValues<this>): void;
}

/** WarTooltip as the split files see it. */
export type TooltipHost = Pick<WarTooltip, keyof WarTooltip> & TooltipHostExtras;

/** Gives the split files typed access to the element. */
export function getTooltipHost(element: WarElement): TooltipHost {
  return element as unknown as TooltipHost;
}

/** Gives the split files the element as the full WarTooltip type. */
export function getTooltipElement(element: WarElement): WarTooltip {
  return element as unknown as WarTooltip;
}
