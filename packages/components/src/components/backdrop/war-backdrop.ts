import { BackdropAppearancePropertiesBase } from './backdrop-base-appearance-properties.js';
import { BackdropLocalePropertiesBase } from './backdrop-base-locale-properties.js';
import { BackdropLoadingPropertiesBase } from './backdrop-base-loading-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import './backdrop-values.js';
import { en as backdropEnglish } from '@warlockcode/warui-core/i18n/messages/backdrop';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarBackdropEventDetail } from './backdrop-types.js';
import { getBackdropInternals } from './backdrop-internals.js';
import { BACKDROP_LAYOUT_STYLES } from './backdrop-styles-layout.js';
import { BACKDROP_STATES_STYLES } from './backdrop-styles-states.js';
import { BACKDROP_THEME_STYLES } from './backdrop-styles-theme.js';

export type { WarBackdropCause, WarBackdropState, WarBackdropEventDetail, WarBackdropImageLoader } from './backdrop-types.js';

registerMessages('backdrop', 'en', backdropEnglish);

export {
  WAR_BACKDROP_LAYERS,
  type WarBackdropLayer,
} from './backdrop-values.js';

/**
 * Dimming layer that covers the page or a container. Decorative by default: the dim layer is `aria-hidden`,
 * it never moves or traps focus and never locks scrolling.
 * @tag war-backdrop
 * @attr {boolean} open - Requests the backdrop to be visible. After `delay` it becomes `opening`, then `open`. A cancelled `war-show` or `war-hide` puts it back.
 * @attr {number} opacity - Dim opacity from 0 to 1 (default 0.5, invalid values fall back, others are clamped). 0 is invisible but still intercepts pointer events.
 * @attr {string} color - Dim colour: a hex, named, functional (`rgb()`, `oklch()`, `color-mix()`) or `var(--token)` colour. Invalid values are ignored and the `--war-backdrop-color` token applies.
 * @attr {number} blur - Blur of the content behind in px (0 to 40). Without `backdrop-filter` support, under `prefers-reduced-transparency` or forced colours the layer gets a more opaque fill instead.
 * @attr {string} background - A `linear|radial|conic-gradient(...)` or an image URL (`https:`, same-origin path or `data:image/*`) that replaces the plain colour. Images load lazily on the first show; a failed image fires `war-background-error` and the colour stays.
 * @attr {string} container - CSS selector (or an element through the property) of an ancestor to cover instead of the viewport. The backdrop must be inside it; a static container becomes `position: relative` while covered and is restored exactly afterwards.
 * @attr {boolean} fixed - Covers the viewport with `position: fixed` (default true). `fixed="false"` uses `position: absolute` in the nearest positioned ancestor. A `container` always uses the absolute mode.
 * @attr {number} z-index - Explicit stacking value; replaces the layer value. The stack position is added to it.
 * @attr {string} layer - Named layer `base|dropdown|sticky|overlay|modal|popover|toast|tooltip` (default `overlay`), read from `--war-z-<layer>`.
 * @attr {string} stack - `shared` (default: only the top-most visible backdrop of the document dims, so overlays never darken twice) or `accumulate` (every backdrop dims, intensities add up).
 * @attr {string} transition - `fade|scale|slide|none` (default `fade`). Instant under `prefers-reduced-motion`.
 * @attr {number} duration - Transition time in ms (0 to 5000, default 200).
 * @attr {string} easing - `linear|ease|ease-in|ease-out|ease-in-out` or `cubic-bezier(...)` (default `ease-out`).
 * @attr {number} delay - Milliseconds to wait before showing; a hide inside the delay cancels the show without events.
 * @attr {number} min-duration - Minimum milliseconds visible once shown; an earlier hide waits for the rest.
 * @attr {string} spotlight - CSS selector (or an element through the property) of a target left uncovered. The hole neither dims nor blocks pointer events.
 * @attr {number} spotlight-padding - Space around the target in px (default 8).
 * @attr {string} spotlight-shape - `rect|rounded|circle` (default `rounded`).
 * @attr {number} spotlight-radius - Corner radius in px for `rounded` (default 8).
 * @attr {boolean} safe-area - Pads the slotted content with the device safe-area insets; the dim itself stays edge to edge.
 * @slot - Optional content (for example a spinner) centred above the dim layer.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-show - Cancelable, before showing (after any delay).
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-shown - After the show transition ended.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-hide - Cancelable, before hiding; cancelling keeps it open.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-hidden - After the hide transition ended.
 * @fires {CustomEvent<{background:string}>} war-background-error - The background image failed to load.
 * @csspart base - Positioned layer.
 * @csspart dim - Dimming, blurring or background layer (`aria-hidden`).
 * @csspart content - Wrapper of the default slot.
 * @cssprop --war-backdrop-color - Dim colour (default `--war-color-scrim`).
 * @cssprop --war-backdrop-blur - Blur radius token used when `blur` is not set.
 * @cssprop --war-backdrop-blur-fallback-opacity - Opacity used when blur is unavailable (default 0.7).
 * @cssprop --war-backdrop-inset-top - Minimum top padding of the content (also `-end`, `-bottom`, `-start`).
 * @cssprop --war-z-overlay - Value of the `overlay` layer (also one token per layer).
 */
export class WarBackdrop extends BackdropLoadingPropertiesBase {

  /** Loaded when one of their properties is set; `backdrop/full` loads all. */
  static override features = defineFeatures({
    extras: {
      props: { closeButton: '', description: undefined, textAlt: undefined, hoverDismiss: 0 },
      load: () => import('./features/extras.js'),
    },
    formatting: {
      props: {
        messages: undefined,
        pseudo: false,
        numberFormat: 'standard',
        numberingSystem: undefined,
        eta: undefined,
        etaMode: 'absolute',
        calendar: undefined,
        timeZone: undefined,
        amount: undefined,
        currency: undefined,
        unit: undefined,
        unitSystem: 'metric',
        showCount: false,
        maxLabel: undefined,
        locale: undefined,
      },
      load: () => import('./features/formatting.js'),
    },
    tour: {
      props: { tour: undefined, tourStep: 0 },
      load: () => import('./features/tour.js'),
    },
    status: {
      props: {
        loading: false,
        message: undefined,
        detail: undefined,
        progress: undefined,
        steps: undefined,
        step: 0,
        cancelAfter: undefined,
        cancelLabel: '',
        timeout: undefined,
        errorMessage: '',
        retryLabel: '',
        skeleton: false,
        skeletonLines: 3,
        successDuration: 800,
        busyText: undefined,
        doneText: undefined,
        showCount: false,
        amount: undefined,
        eta: undefined,
        verbosity: 'brief',
      },
      load: () => import('./features/status.js'),
    },
    spotlight: {
      props: {
        spotlight: undefined,
        spotlightPadding: 8,
        spotlightShape: 'rounded',
        spotlightRadius: 8,
      },
      load: () => import('./features/spotlight.js'),
    },
    portal: {
      props: { portal: false, routeRule: 'keep', theme: 'auto' },
      load: () => import('./features/portal.js'),
    },
  });
  static override properties = {
    ...BackdropAppearancePropertiesBase.properties,
    ...BackdropLocalePropertiesBase.properties,
    ...BackdropLoadingPropertiesBase.properties,
  };

  static override styles = [
    WarElement.styles,
    BACKDROP_LAYOUT_STYLES,
    BACKDROP_STATES_STYLES,
    BACKDROP_THEME_STYLES,
  ];
  constructor() {
    super();
    const internals = getBackdropInternals(this);
    for (const name of ['show', 'shown', 'hide', 'hidden'])
      this.addEventListener(`war-${name}`, (event) => {
        const cause = (event as CustomEvent<WarBackdropEventDetail>).detail
          ?.cause;
        internals.eventLog.push(`${name}:${cause ?? ''}`);
        if (internals.eventLog.length > 50) internals.eventLog.shift();
      });
  }
}

defineWarElement('backdrop', WarBackdrop);
