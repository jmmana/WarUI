import { SpinnerBasePortalService } from './spinner-base-portal-service.js';
import { getSpinnerHost } from './spinner-host.js';
import type { WarSpinnerStrings } from './spinner-i18n.js';
import { getAriaValueText, artwork, formatter, getFraction, handleMotionChange, isProgress, resolvedDirection, getResolvedKind, resolvedLocale, getResolvedValue, getStepActive, stepText, strings, getValueText } from './spinner-progress-state.js';
import { type ValueFormatter } from './spinner-shared.js';
import type { WarSpinnerType } from './spinner-types.js';

export class SpinnerBaseProgressState extends SpinnerBasePortalService {
  /** Slotted artwork or indicator element, if any. */
  get artwork(): Element | null { return artwork(getSpinnerHost(this)); }

  /** Which drawing is shown; artwork wins over an image, which wins over the type. */
  get resolvedKind(): WarSpinnerType | 'artwork' | 'image' { return getResolvedKind(getSpinnerHost(this)); }

  /** Locale used for the strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string { return resolvedLocale(getSpinnerHost(this)); }

  /** Direction the label layout follows: `ltr` or `rtl`. */
  get resolvedDirection(): 'ltr' | 'rtl' { return resolvedDirection(getSpinnerHost(this)); }

  /** Built-in strings of the resolved locale with the `i18n` overrides on top. */
  get strings(): WarSpinnerStrings { return strings(getSpinnerHost(this)); }

  private get formatter(): ValueFormatter { return formatter(getSpinnerHost(this)); }

  /** True when `total-steps` is a number, so the progress comes from the steps. */
  private get stepActive(): boolean { return getStepActive(getSpinnerHost(this)); }

  /** `Step 3 of 8` in the active locale and numeral script. */
  get stepText(): string { return stepText(getSpinnerHost(this)); }

  /** True when the amount of work is known, so the semantics are progress. */
  get isProgress(): boolean { return isProgress(getSpinnerHost(this)); }

  /** Value clamped to the range; invalid values count as the minimum. */
  get resolvedValue(): number { return getResolvedValue(getSpinnerHost(this)); }

  /** Progress as a fraction from 0 to 1. */
  get fraction(): number { return getFraction(getSpinnerHost(this)); }

  /** Readable value text: the visible readout, formatted for the locale. */
  get valueText(): string { return getValueText(getSpinnerHost(this)); }

  /** Spoken value text: `aria-valuetext` and the milestone announcements. */
  get ariaValueText(): string { return getAriaValueText(getSpinnerHost(this)); }

  private readonly handleMotionChange = (event: { matches: boolean }): void => handleMotionChange(getSpinnerHost(this), event);
}
