import { nothing, type TemplateResult } from 'lit';
import type { NormalizedSliderZone, WarSliderAnnouncementCategory, WarSliderScheduleRule } from './slider-model.js';
import type { WarSliderBrandInput } from './slider-theme.js';
import type { ValueKind } from './slider-constants.js';
import type { WarSliderChangeSource, WarSliderInteractionCause, WarSliderEventDetail, WarSliderHoldDetail, WarSliderInteractionDetail } from './slider-event-types.js';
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
  resolveDefaultRaw(): number;
  applyRawChange(candidateRaw: number, options: { programmatic: boolean; source: WarSliderChangeSource; cause: WarSliderInteractionCause; emitInput: boolean; emitChange: boolean; stepOverride?: number; skipSnap?: boolean; feedback?: boolean; }): boolean;
  emitSliderEvent(name: | 'war-slider-input-start' | 'war-slider-input' | 'war-slider-input-end' | 'war-slider-change', detail: WarSliderEventDetail): boolean;
  syncFormValue(): void;
  syncHostAttrs(): void;
  applyCssomMap(el: HTMLElement | null | undefined, props: Record<string, string>, clearKeys: readonly string[]): void;
  syncValidity(): void;
  getLinkedPeers(): SliderHost[];
  computeLinkedRebalance(desiredRaw: number): { activeValue: number; peerUpdates: Array<{ peer: SliderHost; value: number }>; constrained: boolean; } | null;
  applyLinkedPeerUpdates(updates: Array<{ peer: SliderHost; value: number }>): void;
  syncToLinked(): void;
  setRatingStop(val: number): void;
  toggleTooltipByKey(): void;
  handleAnnouncementEnqueue(category: WarSliderAnnouncementCategory, text: string): void;
  createChangeSummaryData(): { summary: string; delta: number; from: number | string | Date; to: number | string | Date; updates: number; };
  feature<T>(name: string): T | undefined;
  renderFeature(name: string): unknown;
}
