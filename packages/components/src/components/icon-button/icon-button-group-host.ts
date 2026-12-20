import type { WarIconButtonGroup } from './war-icon-button-group.js';
import type { PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarIconButton } from './war-icon-button.js';

/** Private and protected members of WarIconButtonGroup used by the split modules. */
export interface IconButtonGroupInternals {
  hiddenCount: number;
  moreOpen: boolean;
  i18n: LocalizeController;
  current: HTMLElement | undefined;
  observer: ResizeObserver | undefined;
  isDisabled(b: WarIconButton): boolean;
  updated(changed: PropertyValues<WarIconButtonGroup>): void;
  syncTabStops(): void;
  onFocusIn: (event: Event) => void;
  onKey: (event: KeyboardEvent) => void;
  onSlot: () => void;
  render(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarIconButtonGroup as the split modules see it: public members plus IconButtonGroupInternals. */
export type IconButtonGroupHost = Pick<WarIconButtonGroup, keyof WarIconButtonGroup> & IconButtonGroupInternals;

/** Gives the split modules typed access to the element's private members. */
export function getIconButtonGroupHost(element: WarIconButtonGroup): IconButtonGroupHost {
  return element as unknown as IconButtonGroupHost;
}
