import { loadFloatingOnUse } from '../../controllers/overlay/floating-loader.js';
import { resolveSource } from './tooltip-chart-binding.js';
import { DISABLED_CONTROL } from './tooltip-constants.js';
import { getAnchorReference, handleWrapper, syncNativeTitle } from './tooltip-delegation.js';
import { handleOverlay } from './tooltip-dismissal.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { apply, applyDelayClear } from './tooltip-opening.js';
import { applyPressEnd } from './tooltip-pointer.js';
import { syncPositioning } from './tooltip-positioning-state.js';
import { syncText } from './tooltip-text-sync.js';

/** Makes the wrapper of a disabled control focusable and labelled. */
function applyDisabledWrapper(wrapper: Element | null | undefined, source: Element) {
    wrapper?.setAttribute('data-disabled', '');
    wrapper?.setAttribute('tabindex', '0');
    wrapper?.setAttribute('role', 'group');
    wrapper?.setAttribute('aria-disabled', 'true');
    const label =
      source.getAttribute('aria-label') || source.textContent?.trim();
    if (label) wrapper?.setAttribute('aria-label', label);
}

/** Adds the pointer, focus and chart listeners on the trigger. */
function applyTriggerListeners(host: TooltipHost, listener: HTMLElement | null | undefined, options: { signal: AbortSignal }) {
  const internals = getTooltipInternals(host);
  if (!internals.delegateRoot) {
    if (listener) loadFloatingOnUse(listener);
    listener?.addEventListener('pointerenter', internals.enterTrigger, options);
    listener?.addEventListener('pointerleave', internals.leaveTrigger, options);
    listener?.addEventListener('focusin', internals.focusTrigger, options);
    listener?.addEventListener('focusout', internals.blurTrigger, options);
    listener?.addEventListener('pointerdown', internals.pointerDown, options);
    listener?.addEventListener('click', internals.click, {
      ...options,
      capture: true,
    });
    listener?.addEventListener('contextmenu', internals.contextMenu, options);
  }
  if (host.pattern === 'chart') {
    listener?.addEventListener('pointermove', internals.chartPointer, options);
    listener?.addEventListener('pointerover', internals.chartPointer, options);
    listener?.addEventListener('focusin', internals.chartFocus, {
      ...options,
      capture: true,
    });
    listener?.addEventListener('pointerdown', internals.chartPointer, {
      ...options,
      capture: true,
    });
  }
}

/** Closes the tooltip when its popover overlay closes. */
function applyOverlayListeners(host: TooltipHost, options: { signal: AbortSignal }) {
  const overlay = handleOverlay(host);
  overlay?.addEventListener(
    'close',
    () => apply(host, false, 'target', true),
    options,
  );
  overlay?.addEventListener(
    'toggle',
    (event) => {
      if ('newState' in event && event.newState === 'closed')
        apply(host, false, 'target', true);
    },
    options,
  );
}

/** Adds the document and window listeners for dismissal, press and layout. */
function applyDocumentListeners(host: TooltipHost, options: { signal: AbortSignal }) {
  const internals = getTooltipInternals(host);
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  doc.addEventListener('pointerdown', internals.outside, {
    ...options,
    capture: true,
  });
  doc.addEventListener('pointermove', internals.pointerMove, {
    ...options,
    capture: true,
  });
  doc.addEventListener('pointerup', internals.pointerUp, {
    ...options,
    capture: true,
  });
  doc.addEventListener('pointercancel', internals.pointerCancel, {
    ...options,
    capture: true,
  });
  doc.addEventListener('keydown', internals.key, { ...options, capture: true });
  doc.addEventListener('scroll', internals.scroll, { ...options, capture: true });
  view?.addEventListener('scroll', internals.scroll, options);
  view?.addEventListener('resize', internals.layoutChanged, options);
  doc.fonts?.addEventListener('loadingdone', internals.layoutChanged, options);
}

/** Watches the source for changes and resizes. */
function syncSourceObservers(host: TooltipHost, source: Element, view: Document["defaultView"]) {
  const internals = getTooltipInternals(host);
  internals.sourceObserver = new MutationObserver(internals.onSlotChange);
  internals.sourceObserver.observe(source, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      'disabled',
      'aria-disabled',
      'aria-invalid',
      'style',
      'class',
      'title',
      'data-tooltip',
      'data-tooltip-overflow',
    ],
  });
  const Resize = view?.ResizeObserver;
  if (Resize) {
    internals.layoutObserver = new Resize(internals.layoutChanged);
    internals.layoutObserver.observe(source);
  }
}

/** Executes bind for WarTooltip. */
export function applyBinding(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const source = resolveSource(host);
  const wrapper = handleWrapper(host);
  const disabledWrapper =
    host.wrapDisabled &&
    source?.parentElement === host &&
    source.matches(DISABLED_CONTROL);
  const listener = disabledWrapper ? wrapper : source;
  if (source === internals.source && listener === internals.listener && internals.binding)
    return;
  const previous = internals.source;
  applyDelayClear(host);
  applyPressEnd(host, false);
  applyBindingDetach(host);
  internals.source = source;
  syncNativeTitle(host);
  internals.listener = listener;
  if (disabledWrapper) {
    applyDisabledWrapper(wrapper, source);
  }
  if (!host.isConnected) return;
  const binding = (internals.binding = new AbortController());
  const options = { signal: binding.signal };
  applyTriggerListeners(host, listener, options);
  applyOverlayListeners(host, options);
  applyDocumentListeners(host, options);
  const view = host.ownerDocument.defaultView;
  if (source) {
    syncSourceObservers(host, source, view);
  }
  syncText(host);
  if (internals.visible && previous !== source) {
    if (getAnchorReference(host)) syncPositioning(host);
    else apply(host, false, 'target', true);
  }
}

/** Executes detachBinding for WarTooltip. */
export function applyBindingDetach(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  internals.binding?.abort();
  internals.binding = undefined;
  internals.sourceObserver?.disconnect();
  internals.layoutObserver?.disconnect();
  if (internals.labelled) {
    internals.labelled.removeAttribute('aria-label');
    internals.labelled = undefined;
  }
  handleWrapper(host)?.removeAttribute('data-disabled');
  handleWrapper(host)?.removeAttribute('tabindex');
  handleWrapper(host)?.removeAttribute('role');
  handleWrapper(host)?.removeAttribute('aria-disabled');
  handleWrapper(host)?.removeAttribute('aria-label');
  if (internals.described) {
    applyDescriptionRemoval(host, internals.described);
    if (internals.ariaExpanded === null)
      internals.described.removeAttribute('aria-expanded');
    else internals.described.setAttribute('aria-expanded', internals.ariaExpanded);
  }
  internals.description?.remove();
  internals.description = undefined;
  internals.described = undefined;
  internals.listener = undefined;
  internals.source = undefined;
  syncNativeTitle(host);
  internals.overTrigger = internals.overTip = internals.focused = internals.pinned = false;
}

/** Executes removeDescription for WarTooltip. */
export function applyDescriptionRemoval(host: TooltipHost, target: HTMLElement): void {
  const internals = getTooltipInternals(host);
  const values = (target.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter((value) => value && value !== internals.describedId);
  if (values.length)
    target.setAttribute('aria-describedby', values.join(' '));
  else target.removeAttribute('aria-describedby');
}
