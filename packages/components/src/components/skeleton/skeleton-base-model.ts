import type { WarSkeleton } from './war-skeleton.js';
import { enumOr } from '../../base/variants.js';
import { VARIANTS, DENSITIES, type Responsive } from './skeleton-types.js';
import { sanitizeCount, MAX_LINES, MAX_COUNT, sanitizeMs, DEFAULT_FADE_MS } from './skeleton-loading.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseLocale } from './skeleton-base-locale.js';

/** Loading, variant, density, counts and fade rules of the skeleton. */
export abstract class SkeletonBaseModel extends SkeletonBaseLocale {
  /** True while `loading` is requested. */
  isLoading(): boolean {
    const host = getSkeletonHost(this);
    return host.loading;
  }


  /** The variant in use: `variant` normalized to a known value (`text` when invalid). @exception default-path */
  getVariant(): 'text' | 'rect' | 'circle' | 'card' | 'list-item' {
    const host = getSkeletonHost(this);
    return enumOr(host.variant, VARIANTS, 'text');
  }


  /** The density in use: `density` normalized to a known value (`comfortable` when invalid). */
  getDensity(): 'compact' | 'comfortable' | 'spacious' {
    const host = getSkeletonHost(this);
    return enumOr(host.density, DENSITIES, 'comfortable');
  }


  /** The number of text lines in use: `lines` normalized to 1..20 (1 when `inline`). @exception default-path */
  getLineCount(): number {
    const host = getSkeletonHost(this);
    if (host.inline) return 1;
    const base = sanitizeCount(host.lines, MAX_LINES, 3);
    return this.feature<Responsive>('responsive')?.lines(this as unknown as WarSkeleton, base) ?? base;
  }


  /** Number of placeholder items currently on screen; 0 when loaded or while `delay` is pending. */
  getPlaceholderCount(): number {
    const host = getSkeletonHost(this);
    if (!host.shown) return 0;
    const custom = this.querySelectorAll(':scope > [slot=placeholder]').length;
    return custom || sanitizeCount(host.count, MAX_COUNT);
  }


  /** True when the default slot holds an element or non-blank text. @exception default-path */
  get hasContent(): boolean {
    return [...this.childNodes].some(
      (node) =>
        (node instanceof Element && node.getAttribute('slot') === null) ||
        (node.nodeType === 3 && node.textContent?.trim() !== ''),
    );
  }


  /** Sets `loading` and returns the new value. */
  setLoading(value: boolean): boolean {
    const host = getSkeletonHost(this);
    host.loading = value === true;
    return host.loading;
  }


  /** True while placeholders are on screen; it can lag `loading` because of `delay` and `min-duration`. */
  get placeholderVisible(): boolean {
    const host = getSkeletonHost(this);
    return host.shown;
  }


  /** Fade length in milliseconds after `animated` and reduced motion are applied. @exception default-path */
  get effectiveFadeDuration(): number {
    const host = getSkeletonHost(this);
    return !host.animated ||
      WarUITestMode.instantTransitions ||
      host.prefersReducedMotion()
      ? 0
      : sanitizeMs(host.fadeDuration, DEFAULT_FADE_MS);
  }
}
