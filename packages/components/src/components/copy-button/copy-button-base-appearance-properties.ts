import type { PropertyDeclarations } from 'lit';
import type { WarCopyItem } from './copy-security.js';
import type { WarTone, WarAppearance, WarShape } from '../../base/variants.js';
import type {
  WarCopySize,
  WarCopyVariant,
  WarCopyAnimation,
  WarCopyFailureReason,
} from './copy-button-types.js';
import type { WarCopyTooltipPlacement } from './copy-layout.js';
import type { WarCopyToastPosition } from './copy-feedback.js';
import {
} from './copy-button-constants.js';
import { CopySourcePropertiesBase } from './copy-button-base-source-properties.js';

/** Milliseconds the tooltip waits before showing. */
export const DEFAULT_TOOLTIP_DELAY = 500;

/** Milliseconds the success state stays visible. */
export const DEFAULT_SUCCESS_DURATION = 2000;

/** Declares the label, look, placement, feedback, preview, theme and palette properties of the copy button. */
export class CopyAppearancePropertiesBase extends CopySourcePropertiesBase {
  static override properties: PropertyDeclarations = {
    persistKey: { attribute: 'persist-key', reflect: true },
    items: { attribute: false },
    label: { reflect: true },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    shape: { reflect: true },
    inline: { type: Boolean, reflect: true },
    adornment: { type: Boolean, reflect: true },
    overlay: { type: Boolean, reflect: true },
    revealOnHover: {
      type: Boolean,
      attribute: 'reveal-on-hover',
      reflect: true,
    },
    tooltipPlacement: { attribute: 'tooltip-placement', reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    hint: { reflect: true },
    noIcon: { type: Boolean, attribute: 'no-icon', reflect: true },
    nameTip: { state: true },
    parentActive: { state: true },
    flipped: { state: true },
    successDuration: { type: Number, attribute: 'success-duration' },
    successMessage: { attribute: 'success-message', reflect: true },
    successAnnouncement: { attribute: 'success-announcement', reflect: true },
    noManualFallback: {
      type: Boolean,
      attribute: 'no-manual-fallback',
      reflect: true,
    },
    toast: { reflect: true },
    showCount: { type: Boolean, attribute: 'show-count', reflect: true },
    animation: { reflect: true },
    previewLength: { type: Number, attribute: 'preview-length' },
    sensitive: { type: Boolean, reflect: true },
    previewMask: { type: Boolean, attribute: 'preview-mask', reflect: true },
    disableWhenEmpty: {
      type: Boolean,
      attribute: 'disable-when-empty',
      reflect: true,
    },
    disabledReason: { attribute: 'disabled-reason' },
    showReason: { type: Boolean, attribute: 'show-reason', reflect: true },
    error: { attribute: false },
    theme: { type: String },
    density: { type: String },
    selected: { type: Boolean, reflect: true },
    brand: { type: String },
    palette: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: { type: String },
  };

  declare persistKey: string;

  declare items: readonly WarCopyItem[] | undefined;

  declare label: string;

  declare iconOnly: boolean;

  declare loading: boolean;

  declare disabled: boolean;

  declare softDisabled: boolean;

  declare tone: WarTone | undefined;

  declare appearance: WarAppearance | undefined;

  declare size: WarCopySize;

  declare variant: WarCopyVariant | undefined;

  declare shape: WarShape | undefined;

  declare inline: boolean;

  declare adornment: boolean;

  declare overlay: boolean;

  declare revealOnHover: boolean;

  declare tooltipPlacement: WarCopyTooltipPlacement;

  declare tooltipDelay: number;

  declare hint: string;

  declare noIcon: boolean;

  declare protected nameTip: boolean;

  declare protected parentActive: boolean;

  declare protected flipped: boolean;

  declare successDuration: number;

  declare successMessage: string;

  declare successAnnouncement: string;

  declare noManualFallback: boolean;

  declare toast: WarCopyToastPosition | undefined;

  declare showCount: boolean;

  declare animation: WarCopyAnimation;

  declare previewLength: number;

  declare sensitive: boolean;

  declare previewMask: boolean;

  declare disableWhenEmpty: boolean;

  declare disabledReason: string;

  declare showReason: boolean;

  /** Reason of the last failure; undefined when idle or after a success. */
  declare error: WarCopyFailureReason | undefined;

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare selected: boolean;

  declare brand: string;

  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand' | undefined;

  declare fontScale: number | undefined;

  declare nonce: string;

  constructor() {
    super();
    this.persistKey = '';
    this.label = '';
    this.iconOnly = false;
    this.loading = false;
    this.disabled = false;
    this.softDisabled = false;
    this.size = 'md';
    this.inline = false;
    this.adornment = false;
    this.overlay = false;
    this.revealOnHover = false;
    this.tooltipPlacement = 'bottom';
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.hint = '';
    this.noIcon = false;
    this.nameTip = false;
    this.parentActive = false;
    this.flipped = false;
    this.successDuration = DEFAULT_SUCCESS_DURATION;
    this.successMessage = '';
    this.successAnnouncement = '';
    this.noManualFallback = false;
    this.showCount = false;
    this.animation = 'none';
    this.previewLength = 0;
    this.sensitive = false;
    this.previewMask = false;
    this.disableWhenEmpty = false;
    this.disabledReason = '';
    this.showReason = false;
    this.theme = 'auto';
    this.selected = false;
    this.brand = '';
    this.nonce = '';
  }
}
