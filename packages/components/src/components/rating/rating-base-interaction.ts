import {
  resolveValue as normalizeValue,
  getStep as stepOf,
  getTooltip as tooltipFor,
  resolveTooltips as normalizeTooltips,
} from './rating-normalize.js';
import { keyboardSteps } from './rating-constants.js';
import { getRatingHost } from './rating-host.js';
import { getFeatureController } from '../../base/features.js';
import type { LiveRegionController } from '../../controllers/live-region.js';
import { RatingBaseApi } from './rating-base-api.js';

/** Pointer and keyboard interaction and labels of the rating. */
export abstract class RatingBaseInteraction extends RatingBaseApi {
  /**
   * Writes a new rating and emits the change event.
   * @exception sync-public-contract: called by the public setValue() and clear(), and the pointer click and key handlers; callers read the result right after.
   */
  private applyCommittedValue(next: unknown): void {
    const host = getRatingHost(this);
    const previousValue = this.getValue();
    const value = normalizeValue(next, host.scale, host.allowHalf);
    host.fromDefault = false;
    host.value = value;
    if (value > 0 && host.required) host.invalid = false;
    host.syncHostAttrs();
    if (value === previousValue) return;
    this.emit('change', { value, previousValue });
    if (host.announceChange)
      getFeatureController<LiveRegionController>(this, 'announce')?.announce(
        value > 0
          ? this.valueText(value, host.scale)
          : host.message('ratingCleared'),
      );
  }


  /**
   * Sets the hovered star preview.
   * @exception sync-public-contract: called by the public setValue() and clear(), the pointer move, click and key handlers, formResetCallback, willUpdate and the pointerleave template handler; callers read the result right after.
   */
  private setHover(hoverValue: number | null): void {
    const host = getRatingHost(this);
    if (host.hover === hoverValue) return;
    host.hover = hoverValue;
    host.syncHostAttrs();
    this.emit('hover-change', { hoverValue });
  }


  private candidate(index: number, event: MouseEvent): number {
    const host = getRatingHost(this);
    if (!host.allowHalf) return index;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const fraction =
      rect.width > 0 ? (event.clientX - rect.left) / rect.width : 1;
    const start =
      this.resolvedDirection === 'rtl' ? fraction > 0.5 : fraction <= 0.5;
    return start ? index - 0.5 : index;
  }


  private onPointerMove(index: number, event: MouseEvent): void {
    const host = getRatingHost(this);
    if (host.interactive) this.setHover(this.candidate(index, event));
  }


  private handleStarClick(index: number, event: MouseEvent): void {
    const host = getRatingHost(this);
    if (!host.interactive) return;
    const next = this.candidate(index, event);
    this.applyCommittedValue(next === this.getValue() && host.allowClear ? 0 : next);
    this.setHover(null);
  }


  private handleStarKey(event: KeyboardEvent): void {
    const host = getRatingHost(this);
    if (!host.interactive || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const step = stepOf(host.allowHalf);
    const rtl = this.resolvedDirection === 'rtl';
    const current = this.getValue();
    if (
      event.key === 'Enter' ||
      event.key === ' ' ||
      event.key === 'Spacebar'
    ) {
      event.preventDefault();
      if (event.repeat) return;
      const target = host.hover ?? current;
      if (target === 0) return;
      if (target === current) {
        if (host.allowClear) this.applyCommittedValue(0);
      } else this.applyCommittedValue(target);
      this.setHover(null);
      return;
    }
    let next: number;
    if (event.key === 'ArrowRight') next = current + (rtl ? -step : step);
    else if (event.key === 'ArrowLeft') next = current + (rtl ? step : -step);
    else if (event.key in keyboardSteps)
      next =
        current +
        (keyboardSteps[event.key] ?? 0) *
          (event.key.startsWith('Page') ? 1 : step);
    else if (event.key === 'Home') next = host.allowClear ? 0 : step;
    else if (event.key === 'End') next = host.scale;
    else return;
    event.preventDefault();
    this.applyCommittedValue(next);
  }


  /** Custom label for a step; `''` when absent, empty or when the formatter throws. @exception default-path */
  private customLabel(step: number, max: number): string {
    const host = getRatingHost(this);
    if (typeof host.getItemLabel !== 'function') return '';
    try {
      const label = host.getItemLabel(step, max, this.resolvedLocale);
      return typeof label === 'string' ? label.trim() : '';
    } catch {
      return '';
    }
  }


  /** Returns the spoken text for a rating value. @exception default-path */
  private valueText(value: number, max: number): string {
    const host = getRatingHost(this);
    const custom = value > 0 ? this.customLabel(value, max) : '';
    if (custom) return custom;
    const tooltip = tooltipFor(normalizeTooltips(host.tooltips), value);
    const values = { value: host.num(value), max: host.num(max) };
    return tooltip
      ? host.message('ratingValueLabel', { ...values, label: tooltip })
      : host.message('ratingValue', values);
  }


  /** Accessible name: `aria-labelledby` text, then `label`, then `aria-label`; `''` when none. @exception default-path */
  private groupName(): string {
    const host = getRatingHost(this);
    const ids = (host.ariaLabelledby ?? '').split(/\s+/).filter(Boolean);
    if (ids.length > 0) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = ids
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return host.label || (host.ariaLabel ?? '').trim() || '';
  }
}
