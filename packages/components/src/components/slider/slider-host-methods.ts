import { type TemplateResult } from 'lit';
import type { ValueKind } from './slider-constants.js';
import type { WarSliderEventDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Private helper methods of WarSlider. */
export interface SliderHostMethods {
  setScheduledTimeout(cb: () => void, ms: number): number;
  setScheduledInterval(cb: () => void, ms: number): number;
  formatVisualText(text: string, options?: { translated?: boolean; abbreviate?: boolean }): string;
  getVisualMessage(key: string, values?: Readonly<Record<string, string | number>>): string;
  renderBidi(rawText: string, displayText?: string): TemplateResult | string;
  getMessage(key: string, values?: Readonly<Record<string, string | number>>): string;
  parseExternalInput(input: number | string | Date | null | undefined): { raw: number; kind: ValueKind } | null;
  resolveExternalValue(raw: number): number | string | Date;
  emitSliderEvent(name: | 'war-slider-input-start' | 'war-slider-input' | 'war-slider-input-end' | 'war-slider-change', detail: WarSliderEventDetail): boolean;
  syncFormValue(): void;
  syncHostAttrs(): void;
  applyCssomMap(el: HTMLElement | null | undefined, props: Record<string, string>, clearKeys: readonly string[]): void;
  syncValidity(): void;
  getLinkedPeers(): SliderHost[];
  computeLinkedRebalance(desiredRaw: number): { activeValue: number; peerUpdates: Array<{ peer: SliderHost; value: number }>; constrained: boolean; } | null;
  applyLinkedPeerUpdates(updates: Array<{ peer: SliderHost; value: number }>): void;
  syncToLinked(): void;
  createChangeSummaryData(): { summary: string; delta: number; from: number | string | Date; to: number | string | Date; updates: number; };
  feature<T>(name: string): T | undefined;
  renderFeature(name: string): unknown;
}
