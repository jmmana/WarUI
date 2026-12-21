import type { PropertyValues } from 'lit';
import type { WarButtonGroupMenu, WarButtonGroupChangeSource } from './button-group-types.js';
import type { WarButtonGroup } from './war-button-group.js';

/** Private methods of WarButtonGroup. */
export interface ButtonGroupHostMethods {
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  shouldUpdate(changed: PropertyValues<WarButtonGroup>): boolean;
  willUpdate(changed: PropertyValues<WarButtonGroup>): void;
  buttons(): HTMLElement[];
  sync(): void;
  updated(changed: PropertyValues<WarButtonGroup>): void;
  trigger(kind: WarButtonGroupMenu): HTMLElement | null;
  panel(kind: WarButtonGroupMenu): HTMLElement | null;
  activate(button: HTMLElement): void;
  current(): unknown[];
  request(list: unknown[], source: WarButtonGroupChangeSource, interactionSource?: 'pointer' | 'keyboard' | 'api'): boolean;
  toggle(value: unknown): boolean;
  ask(button: HTMLElement): void;
  evaluateToolbarCollapse(width: number): void;
  text(button: HTMLElement): string;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
