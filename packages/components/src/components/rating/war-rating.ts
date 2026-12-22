import { type PropertyValues } from 'lit';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { subscribeRatingConfig } from './rating-config.js';
import { WarElement } from '../../base/war-element.js';
import { registerLocale, subscribeLocales } from './rating-locale.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import { resolveValue } from './rating-normalize.js';
import { en as ratingEnglish } from '@warlockcode/warui-core/i18n/messages/rating';
import { registerMessages } from '../../base/messages.js';
import { ratingStyles } from './rating-styles.js';
import { defineFeatures } from '../../base/features.js';
import './rating-icons.js';
import './rating-types.js';
import { REDUCED_MOTION } from './rating-constants.js';

registerMessages('rating', 'en', ratingEnglish);

import { getRatingHost } from './rating-host.js';
import { RatingBaseValueProperties } from './rating-base-value-properties.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/**
 * A numeric rating scale (stars by default) with optional half steps. It is a
 * form-associated `role="slider"` with arrow, Page, Home and End keys, plus
 * Enter / Space activation. The slider is the single tab stop of the group
 * (a roving tabindex is not needed because the steps are not focusable).
 * @tag war-rating
 * @cssprop --war-rating-focus-ring - Colour of the `:focus-visible` ring (alias `--war-rati-focus-ring`).
 * @cssprop --war-rating-label-color - Colour of the visible label.
 * @fires war-change - The value changed. Detail: `{ value, previousValue }`.
 * @fires war-hover-change - The hover preview changed. Detail: `{ hoverValue }`, `null` on leave.
 * @slot icon - A custom icon (for example an `<svg>`), cloned into every rating step. It is decorative.
 * @csspart base - The slider element.
 * @csspart container - Same element as `base`.
 * @csspart group - The wrapper around the items.
 * @csspart item - One rating step.
 * @csspart item-active - A step that is (partly) filled.
 * @csspart item-inactive - A step that is empty.
 * @csspart icon - Each icon layer inside a step.
 * @csspart label - Visible label shown with `show-label`: the tooltip or `value / max`.
 * @attr {string} dir - `auto | ltr | rtl` (default `auto`). An explicit `ltr` or `rtl` wins over the page; `auto` follows the nearest ancestor `dir` and then the script of the locale. Arrow keys mirror in `rtl`.
 * @cssprop --war-rati-font-family - Font stack of the labels (default: the theme font plus a multi-script system stack, no web fonts).
 * @cssprop --war-rati-active-color - Colour of filled icons.
 * @cssprop --war-rati-inactive-color - Colour of empty icons.
 * @cssprop --war-rati-hover-color - Colour of the hover preview.
 * @cssprop --war-rati-size - Icon size (default from `size`).
 * @cssprop --war-rati-gap - Space between items (default from `density`).
 * @cssprop --war-rati-focus-ring - Focus ring colour.
 * @cssprop --war-rati-label-color - Readout colour.
 */
export class WarRating extends RatingBaseValueProperties {
  /**
   * A getter so wrapper-gen does not treat the numeric value as a string form value.
   * @exception sync-public-contract: static getter WarRating.formAssociated is read by the browser when the element is defined.
   */
  static get formAssociated(): boolean {
    return true;
  }




  static override features = defineFeatures({
    readout: {
      props: { showLabel: false, labelFormat: null },
      load: () => import('./features/readout.js'),
    },
    announce: {
      props: { announceChange: false },
      load: () => import('./features/announce.js'),
    },
    unstyled: {
      props: { unstyled: false },
      load: () => import('./features/unstyled.js'),
    },
  });


  static override styles = [WarElement.styles, ratingStyles];


  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  /** Registers strings for a language for every rating (see `registerLocale`). */
  static registerLocale = registerLocale;


  /** Registers locale and theme watchers when the element connects. @exception default-path */
  override connectedCallback(): void {
    const host = getRatingHost(this);
    super.connectedCallback();
    host.unwatchLocale?.();
    host.unwatchLocale = watchLocale(this, host.handleLocaleChange);
    host.unwatchConfig?.();
    host.unwatchConfig = WarUIConfig.subscribe(() => {
      host.handleLocaleChange();
      this.requestUpdate();
    });
    host.unwatchProvider?.();
    host.unwatchProvider = subscribeRatingConfig(() => {
      host.handleLocaleChange();
      host.syncTheme();
      this.requestUpdate();
    });
    host.unwatchRegistry?.();
    host.unwatchRegistry = subscribeLocales(host.handleLocaleChange);
    host.unwatchTheme?.();
    host.unwatchTheme = watchTheme(this.ownerDocument, () => {
      host.syncTheme();
      this.requestUpdate();
    });
    host.syncTheme();
    host.watchIcon();
    const query = this.ownerDocument.defaultView?.matchMedia?.(REDUCED_MOTION);
    if (query) {
      host.motionQuery = query;
      host.reduced = query.matches;
      query.addEventListener?.('change', host.onMotionChange);
    }
  }


  /** Removes watchers when the element disconnects. @exception default-path */
  override disconnectedCallback(): void {
    const host = getRatingHost(this);
    try {
      super.disconnectedCallback();
    } finally {
      host.unwatchLocale?.();
      host.unwatchLocale = undefined;
      host.unwatchConfig?.();
      host.unwatchConfig = undefined;
      host.unwatchProvider?.();
      host.unwatchProvider = undefined;
      host.unwatchRegistry?.();
      host.unwatchRegistry = undefined;
      host.loadedLocale = undefined;
      host.unwatchTheme?.();
      host.unwatchTheme = undefined;
      host.iconObserver?.disconnect();
      host.hover = null;
      host.motionQuery?.removeEventListener?.('change', host.onMotionChange);
      host.motionQuery = undefined;
      host.syncHostAttrs();
    }
  }


  /** Syncs catalog and theme before each render. @exception default-path */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getRatingHost(this);
    host.syncCatalog();
    if (changed.has('theme')) host.syncTheme();
    if (changed.has('value') && this.value !== host.derived)
      host.fromDefault = this.value == null;
    const unset = this.value == null;
    if (unset || (changed.has('defaultValue') && host.fromDefault)) {
      host.fromDefault = true;
      host.derived = resolveValue(
        this.defaultValue,
        host.scale,
        this.allowHalf,
      );
      this.value = host.derived;
    }
    const value = this.getValue();
    if (value !== this.value) this.value = value;
    if (!host.interactive) host.setHover(null);
    host.syncHostAttrs();
  }


  /** Sends the current value to the form after each render. @exception default-path */
  protected override updated(): void {
    const host = getRatingHost(this);
    setInternalsFormValue(
      this.internals,
      this.disabled ? null : String(this.getValue()),
    );
    const missing = this.required && this.getValue() === 0;
    if (!missing && !host.flagged) return;
    host.flagged = missing;
    if (missing)
      setInternalsValidity(
        this.internals,
        { valueMissing: true },
        host.message('ratingRequired'),
        this.renderRoot.querySelector<HTMLElement>('.base') ?? undefined,
      );
    else setInternalsValidity(this.internals, {});
  }
}

/** The element type of `<war-rating>`. */
export type WarRatingElement = WarRating;

defineWarElement('rating', WarRating);

/**
 * Registers the rating under a custom tag name (for micro-frontends). It is
 * idempotent: an already defined tag is left untouched and never throws.
 * @exception sync-public-contract: exported function registerWarRating is public API; apps call it before the page uses the tag.
 */
export function registerWarRating(tagName = 'war-rating'): string {
  const registry = globalThis.customElements;
  if (!registry || registry.get(tagName)) return tagName;
  registry.define(tagName, class extends WarRating {});
  return tagName;
}

export { type WarRatingChangeDetail, type RatingIconPreset, type WarRatingTheme, type WarRatingDensity } from './rating-types.js';
