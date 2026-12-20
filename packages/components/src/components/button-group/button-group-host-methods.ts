import type { PropertyValues } from 'lit';
import type { WarButtonGroupInteractionKind } from './button-group-toolbar.js';
import type { WarButtonGroupMenu, WarButtonGroupChangeSource } from './button-group-types.js';
import type { WarButtonGroup } from './war-button-group.js';

/** Private methods of WarButtonGroup. */
export interface ButtonGroupHostMethods {
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  shouldUpdate(changed: PropertyValues<WarButtonGroup>): boolean;
  willUpdate(changed: PropertyValues<WarButtonGroup>): void;
  buttons(): HTMLElement[];
  mark(element: Element, name: string, on: boolean, value?: string): void;
  sync(): void;
  updated(changed: PropertyValues<WarButtonGroup>): void;
  trigger(kind: WarButtonGroupMenu): HTMLElement | null;
  panel(kind: WarButtonGroupMenu): HTMLElement | null;
  toggleMenu(kind: WarButtonGroupMenu | null, open: boolean): boolean;
  activate(button: HTMLElement): void;
  current(): unknown[];
  request(list: unknown[], source: WarButtonGroupChangeSource, interactionSource?: 'pointer' | 'keyboard' | 'api'): boolean;
  toggle(value: unknown): boolean;
  formatButtonContent(button: HTMLElement, unitDisplay?: 'short' | 'long' | 'narrow'): string | undefined;
  ask(button: HTMLElement): void;
  cancelConfirm(restoreFocus?: boolean): void;
  evaluateToolbarCollapse(width: number): void;
  emitInteraction(kind: WarButtonGroupInteractionKind, value: unknown, index: number, source: 'pointer' | 'keyboard' | 'api', redacted?: boolean): void;
  text(button: HTMLElement): string;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
