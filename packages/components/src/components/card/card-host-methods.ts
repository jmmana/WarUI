import { type TemplateResult } from 'lit';
import type { WarCard } from './war-card.js';

/** Private methods of WarCard. */
export interface CardHostMethods {
  time(): number;
  setExpanded(next: boolean, immediate?: boolean): void;
  willUpdate(changed: Map<PropertyKey, unknown>): void;
  update(changed: Map<PropertyKey, unknown>): void;
  updated(changed: Map<PropertyKey, unknown>): void;
  report(source: 'render' | 'content' | 'media' | 'animation', error: unknown): void;
  rovers(): WarCard[];
  isTabStop(): boolean;
  refreshGroup(): void;
  rove(event: KeyboardEvent): void;
  navigate(url: string, newTab: boolean): void;
  announce(text: string): void;
  siblings(): WarCard[];
  canDropOn(source: WarCard): boolean;
  finishDrag(): void;
  reorderKey(event: KeyboardEvent): boolean;
  moveTo(from: number, to: number, source: 'pointer' | 'keyboard'): void;
  rtl(): boolean;
  openMenu(x: number | undefined, y: number | undefined): void;
  toggle(): void;
  region(name: 'header' | 'body' | 'footer' | 'actions', dividers: Set<string>, content: TemplateResult, extra?: string): TemplateResult;
  render(): TemplateResult;
  renderCard(): TemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
