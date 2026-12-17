import type { WarSlider } from './war-slider.js';
import { type WarSliderState, type WarSliderResolvedTheme, type WarSliderContrastCheck, type WarSliderExportOptions } from './slider-theme.js';
import { getActiveStates, getResolvedTheme } from './slider-validation-getters.js';
import { getSliderHost } from './slider-host.js';
import { getBrandContrast, getPaletteColors, formatExportedTokens, applyInheritThemeTo } from './slider-theming.js';
import { handleCancelDebounce, handleFlushDebounce, setTouchedState, setPristineState } from './slider-commit.js';
import { setCustomValidity, isValidityValid, handleReportValidity, computeValidation, applyPreset, handleConfirmWarning } from './slider-validation.js';
import { type WarSliderPreset, type WarSliderStats } from './slider-model.js';
import { getLinkedPeers, computeLinkedRebalance, applyLinkedPeerUpdates } from './slider-links.js';
import { handleSubmit, handleCancelSubmit } from './slider-submit.js';
import { loadPersistedValue, handleClearPersistedValue, getStats, handleResetStats } from './slider-persistence.js';
import { SliderLifecycleBase } from './slider-base-lifecycle.js';

/** Declares the theming, validation, link, submit and persistence methods of the slider. */
export class SliderFormApiBase extends SliderLifecycleBase {
  /** Active visual/interaction states reflected on `:state()` and `data-state`. */
  get activeStates(): readonly WarSliderState[] { return getActiveStates(getSliderHost(this)); }

  /** Resolved theme (`light`, `dark`, or `high-contrast`), following ancestor regions and system mode when `theme="auto"`. */
  get resolvedTheme(): WarSliderResolvedTheme { return getResolvedTheme(getSliderHost(this)); }

  /** Reflects `activeStates` onto `:host` as `data-state` and `:state()` via `ElementInternals`. */

  /** Mirrors explicit `theme` and effective `density` onto the host for pure-CSS styling. */

  /** Returns contrast audit rows for the active `brand` prop, or `null` when unset/invalid. */
  getBrandContrast(): readonly WarSliderContrastCheck[] | null { return getBrandContrast(getSliderHost(this)); }

  /** Returns the resolved colour scale for the active `palette` prop. */
  getPaletteColors(count = 5): string[] { return getPaletteColors(getSliderHost(this), count); }

  /** Exports all base and `--war-slider-*` tokens (including active overrides & contrast audit) as CSS text. */
  exportTokens(options: WarSliderExportOptions = {}): string { return formatExportedTokens(getSliderHost(this), options); }

  /** Propagates the active scoped theme and custom tokens to a portalled element outside this subtree. */
  inheritThemeTo(target: HTMLElement): () => void { return applyInheritThemeTo(getSliderHost(this), target); }

  /** Applies `fontScale`, `brand`, `palette`, and `tokens` via CSSOM without inline style templates. */

  /** Applies dynamic positions/custom properties inside shadow DOM via CSSOM instead of inline `style` attributes. */

  /** Forwards `nonce` to any fallback `<style>` elements in legacy shadow DOM environments. */

  /** Cancels any pending debounced `war-slider-change` commit and clears the busy indicator. */
  cancelDebounce(): void { handleCancelDebounce(getSliderHost(this)); }

  /** Immediately flushes any pending debounced `war-slider-change` commit. */
  flushDebounce(): boolean { return handleFlushDebounce(getSliderHost(this)); }

  /** Marks the slider as touched (visited) without modifying its value. */
  markTouched(): void { setTouchedState(getSliderHost(this)); }

  /** Resets dirty and touched flags back to pristine/untouched without changing the value. */
  markPristine(): void { setPristineState(getSliderHost(this)); }

  /** Sets a custom constraint validation message (empty string clears it). */
  setCustomValidity(message: string): void { setCustomValidity(getSliderHost(this), message); }

  /** Synchronously checks constraint validity and emits `war-slider-invalid` when invalid. */
  checkValidity(): boolean { return isValidityValid(getSliderHost(this)); }

  /** Checks validity, reveals validation messages, and focuses the thumb if invalid. */
  reportValidity(): boolean { return handleReportValidity(getSliderHost(this)); }

  /** Runs required + sync/async custom `validators`, updating errors, warnings, and `ElementInternals`. */
  async validate(options?: { show?: boolean; silent?: boolean }): Promise<boolean> { return computeValidation(getSliderHost(this), options); }

  /** Applies a preset by index, label, or `WarSliderPreset` object. */
  applyPreset(target: number | string | WarSliderPreset): boolean { return applyPreset(getSliderHost(this), target); }

  /** Confirms/acknowledges the active soft-limit warning until the value changes again. */
  confirmWarning(): void { handleConfirmWarning(getSliderHost(this)); }

  private getLinkedPeers(): WarSlider[] { return getLinkedPeers(getSliderHost(this)) as never; }

  private computeLinkedRebalance(desiredRaw: number): { activeValue: number; peerUpdates: Array<{ peer: WarSlider; value: number }>; constrained: boolean; } | null { return computeLinkedRebalance(getSliderHost(this), desiredRaw) as never; }

  private applyLinkedPeerUpdates(updates: Array<{ peer: WarSlider; value: number }>,): void { applyLinkedPeerUpdates(getSliderHost(this), updates as never) as never; }

  /** Runs validation and submits the current value through `onSubmit` with busy locking and retry support. */
  async submit(): Promise<boolean> { return handleSubmit(getSliderHost(this)); }

  /** Cancels any in-flight `submit()` operation and unlocks the slider. */
  cancelSubmit(): void { handleCancelSubmit(getSliderHost(this)); }

  /** Restores a previously persisted value under `persistKey`, clamping to current bounds. */
  restorePersistedValue(): boolean { return loadPersistedValue(getSliderHost(this)); }

  /** Removes the persisted value stored under `persistKey`. */
  clearPersistedValue(): void { handleClearPersistedValue(getSliderHost(this)); }

  /** Returns a plain clone of local in-memory interaction statistics (nothing is sent anywhere). */
  getStats(): WarSliderStats { return getStats(getSliderHost(this)); }

  /** Resets all local in-memory interaction statistics back to zero. */
  resetStats(): void { handleResetStats(getSliderHost(this)); }
}
