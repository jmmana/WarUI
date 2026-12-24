import type { PropertyValues } from 'lit';
/**
 * Loading: spinner (with delay and minimum duration), `aria-busy`, a width
 * kept while busy and the label while loading (`keep`, `hide`, `replace`).
 * Loaded by `loading`, its options, or a pending activation.
 */
import { css, html, nothing } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { getButtonLiveRegion } from '../button-content.js';
import {
  getButtonBase,
  getButtonRuntime,
  isButtonBusy,
  isLabelHidden,
  setBaseStyles,
} from '../button-host.js';
import { getButtonString, resolveHostLocale } from '../button-text.js';
import type { WarButton } from '../war-button.js';
import type * as Feedback from './feedback.js';
import { emitStateChange } from './state.js';

export const styles = css`
  @layer war.components {
    [part='base'][aria-busy='true'] {
      cursor: progress;
    }

    [part='spinner'] {
      flex-shrink: 0;
      border: var(--war-border-width) solid currentColor;
      border-inline-end-style: dotted;
      border-radius: var(--war-radius-lg);
      animation: spin var(--war-duration-slow) linear infinite;
    }

    [part='base'][data-locked] {
      box-sizing: border-box;
    }

    [part='base'][data-locked] {
      white-space: nowrap;
    }

    /* A line of text gives the spinner the same baseline as the label. */
    [part='spinner']::before {
      content: '\\200b';
    }

    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }

    [part='base'][data-spinner-placement='end'] [part='spinner'] {
      order: 1;
    }

    [part='base'][data-spinner-placement='center'] [part='spinner'] {
      position: absolute;
      inset-inline-start: calc(50% - 0.5em);
    }

    [part='base'][data-spinner-placement='center'][data-spinner-visible]
      > :not([part='spinner']),
    [part='base'][data-spinner-placement='center'][data-spinner-visible]
      :is([part='start'], [part='end'])
      *,
    [part='base'][data-spinner-placement='center'][data-spinner-visible]
      slot::slotted(*) {
      opacity: 0;
    }

    [part='base'][data-spinner-placement='replace'][data-spinner-visible]
      [part='start'] {
      display: none;
    }

    @media (prefers-reduced-motion: reduce) {
      [part='spinner'] {
        animation: none;
      }
    }
  }
`;

const SPINNER_TIMERS = new WeakMap<WarButton, ReturnType<typeof setTimeout>>();
const SPINNER_SINCE = new WeakMap<WarButton, number>();

/** Renders the spinner while it is shown. */
export function render(host: WarButton): unknown {
  return getButtonRuntime(host).spinnerShown
    ? html`<span part="spinner" aria-hidden="true"></span>`
    : nothing;
}

/** Cancels a pending spinner show or hide. */
export function closeSpinnerTimer(host: WarButton): void {
  clearTimeout(SPINNER_TIMERS.get(host));
  SPINNER_TIMERS.delete(host);
}

/** Shows the spinner after `spinner-delay` and keeps it for `spinner-min-duration`. */
export function syncSpinner(host: WarButton): void {
  closeSpinnerTimer(host);
  const runtime = getButtonRuntime(host);
  const show = () => {
    runtime.spinnerShown = true;
    SPINNER_SINCE.set(host, Date.now());
    const region = getButtonLiveRegion(host.ownerDocument, 'polite');
    region.lang = resolveHostLocale(host) ?? '';
    region.textContent =
      host.loadingText || getButtonString(host, 'loading') || '';
    host.requestUpdate();
  };
  const hide = () => {
    runtime.spinnerShown = false;
    host.requestUpdate();
  };
  if (isButtonBusy(host)) {
    if (runtime.spinnerShown) return;
    if (host.spinnerDelay > 0)
      SPINNER_TIMERS.set(host, setTimeout(show, host.spinnerDelay));
    else show();
    return;
  }
  if (!runtime.spinnerShown) return;
  const rest =
    host.spinnerMinDuration - (Date.now() - (SPINNER_SINCE.get(host) ?? 0));
  if (rest > 0) SPINNER_TIMERS.set(host, setTimeout(hide, rest));
  else hide();
}

/** Keeps the measured width while busy, unless `preserve-width="false"`. */
export function updateLockedWidth(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  if (!isButtonBusy(host) || !host.preserveWidth)
    runtime.lockedWidth = undefined;
  else if (runtime.lockedWidth === undefined && host.hasUpdated) {
    const width = getButtonBase(host)?.getBoundingClientRect().width;
    if (width) runtime.lockedWidth = width;
  }
}

/**
 * True when the spinner and the label need more than the kept width. Without
 * the lock the button takes the width of its content; the padding may be used.
 */
function isLabelCrowded(base: HTMLElement, locked: number): boolean {
  base.style.inlineSize = '';
  const style = getComputedStyle(base);
  const padding =
    parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd);
  const content = base.offsetWidth - (padding || 0);
  base.style.inlineSize = `${locked}px`;
  return content > locked + 0.5;
}

/** Announces a change of `loading`, then follows it with the spinner and the width. */
function handleLoadingChange(host: WarButton, changed: PropertyValues): void {
  if (
    changed.has('loading') &&
    (changed.get('loading') !== undefined || host.loading)
  ) {
    if (!emitStateChange(host, host.loading ? 'loading' : 'idle', 'prop'))
      host.loading = Boolean(changed.get('loading'));
    else if (host.loading)
      featureModule<typeof Feedback>(host, 'feedback')?.closeFeedback(host);
  }
  if (changed.has('loading') || changed.has('isPending')) syncSpinner(host);
  if (
    changed.has('loading') ||
    changed.has('isPending') ||
    changed.has('preserveWidth')
  )
    updateLockedWidth(host);
}

/** Runs the loading state machine on property changes and writes its attributes. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    willUpdate(changed) {
      handleLoadingChange(host, changed);
    },
    updated() {
      const base = getButtonBase(host);
      const runtime = getButtonRuntime(host);
      const locked = runtime.lockedWidth;
      setAttributeValue(base, 'data-loading', isButtonBusy(host));
      setAttributeValue(base, 'data-spinner-visible', runtime.spinnerShown);
      setAttributeValue(
        base,
        'data-spinner-placement',
        host.spinnerPlacement ?? 'start',
      );
      setAttributeValue(base, 'data-locked', locked !== undefined);
      setBaseStyles(host, 'loading', {
        'inline-size': locked === undefined ? undefined : `${locked}px`,
      });
      // A label with no room beside the spinner stays for assistive technology only.
      if (base && locked !== undefined && runtime.spinnerShown)
        if (isLabelCrowded(base, locked))
          base.setAttribute('data-spinner-placement', 'center');
      setAttributeValue(
        base?.querySelector('[part=label]'),
        'data-hidden',
        isLabelHidden(host),
      );
    },
    hostDisconnected() {
      closeSpinnerTimer(host);
    },
  };
}
