import { SpinnerBasePortalService } from './spinner-base-portal-service.js';
import { getSpinnerHost } from './spinner-host.js';
import type { WarSpinnerStrings } from './spinner-i18n.js';
import { ariaValueText,artwork,formatter,fraction,handleMotionChange,isProgress,progressive,range,resolvedDirection,resolvedKind,resolvedLocale,resolvedTransition,resolvedValue,segmentCount,stepActive,stepPercent,stepText,strings,valueText } from './spinner-progress-state.js';
import { type ValueFormatter } from './spinner-shared.js';
import type { WarSpinnerType } from './spinner-types.js';

export class SpinnerBaseProgressState extends SpinnerBasePortalService {
  /** Slotted artwork or indicator element, if any. */
  get artwork(): Element | null { return artwork(getSpinnerHost(this)); }

  /** Which drawing is shown; artwork wins over an image, which wins over the type. */
  get resolvedKind(): WarSpinnerType | 'artwork' | 'image' { return resolvedKind(getSpinnerHost(this)); }

  /** Locale used for the strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string { return resolvedLocale(getSpinnerHost(this)); }

  /** Direction the label layout follows: `ltr` or `rtl`. */
  get resolvedDirection(): 'ltr' | 'rtl' { return resolvedDirection(getSpinnerHost(this)); }

  /** Built-in strings of the resolved locale with the `i18n` overrides on top. */
  get strings(): WarSpinnerStrings { return strings(getSpinnerHost(this)); }

  private get formatter(): ValueFormatter { return formatter(getSpinnerHost(this)); }

  /** True when `total-steps` is a number, so the progress comes from the steps. */
  private get stepActive(): boolean { return stepActive(getSpinnerHost(this)); }

  /** Whole percent of `current-step` in `total-steps`, or undefined without steps or with a non-zero `value`. */
  private get stepPercent(): number | undefined { return stepPercent(getSpinnerHost(this)); }

  /** `Step 3 of 8` in the active locale and numeral script. */
  get stepText(): string { return stepText(getSpinnerHost(this)); }

  /** Progress from a known amount of work: determinate or counted in steps. */
  private get progressive(): boolean { return progressive(getSpinnerHost(this)); }

  private get segmentCount(): number { return segmentCount(getSpinnerHost(this)); }

  /** True when the amount of work is known, so the semantics are progress. */
  get isProgress(): boolean { return isProgress(getSpinnerHost(this)); }

  private get range(): { min: number; max: number } { return range(getSpinnerHost(this)); }

  /** Value clamped to the range; invalid values count as the minimum. */
  get resolvedValue(): number { return resolvedValue(getSpinnerHost(this)); }

  /** Progress as a fraction from 0 to 1. */
  get fraction(): number { return fraction(getSpinnerHost(this)); }

  /** Readable value text: the visible readout, formatted for the locale. */
  get valueText(): string { return valueText(getSpinnerHost(this)); }

  /** Spoken value text: `aria-valuetext` and the milestone announcements. */
  get ariaValueText(): string { return ariaValueText(getSpinnerHost(this)); }

  private get resolvedTransition(): number { return resolvedTransition(getSpinnerHost(this)); }

  private readonly handleMotionChange = (event: { matches: boolean }): void => handleMotionChange(getSpinnerHost(this), event);
}
