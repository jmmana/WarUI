import { composedParent, resolveTooltipElement } from './tooltip-geometry.js';
import { type TooltipGuideHost, getTooltipGuideInternals } from './tooltip-guide-internals.js';
import { closeGuide, getActiveIndex, getData, handleShowRequest } from './tooltip-guide-steps.js';

/** Runs the anchor step of the guide. */
export function resolveAnchor(host: TooltipGuideHost, index = getActiveIndex(host)): HTMLElement | undefined {
    const value = getData(host)[index]?.target ?? host.target;
    const assigned = host.renderRoot
      .querySelector<HTMLSlotElement>('slot')
      ?.assignedElements({ flatten: true });
    const anchor = value
      ? resolveTooltipElement(host, value)
      : assigned?.find(
          (element): element is HTMLElement => element instanceof HTMLElement,
        );
    if (!anchor?.isConnected) return undefined;
    for (let node: Node | null = anchor; node; node = composedParent(node)) {
      if (!(node instanceof Element)) continue;
      const style = host.ownerDocument.defaultView?.getComputedStyle(node);
      if (
        node.hasAttribute('hidden') ||
        node.getAttribute('aria-hidden') === 'true' ||
        style?.display === 'none' ||
        style?.visibility === 'hidden' ||
        style?.visibility === 'collapse'
      )
        return undefined;
    }
    return anchor;
  }

/** Runs the syncTargetTracking step of the guide. */
export function syncTargetTracking(host: TooltipGuideHost): void {
    host.requestUpdate();
  }

/** Runs the reconcile step of the guide. */
export function syncTarget(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
  const track =
    internals.visible ||
    internals.pending ||
    host.helpMode ||
    (host.beacon && !internals.beaconDismissed);
  syncObserver(host, track);
  const target = resolveAnchor(host);
  syncAnchorTracking(host, track, target);
  syncAnchorWait(host, target);
}

/** Starts or stops the mutation observer that follows the target while the guide is active. */
export function syncObserver(host: TooltipGuideHost, track: boolean): void {
  const internals = getTooltipGuideInternals(host);
    if (track && !internals.reconcileObserver) {
      const observer = (internals.reconcileObserver = new MutationObserver(
        internals.syncTargetTracking,
      ));
      const options = {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['id', 'hidden', 'class', 'style', 'aria-hidden'],
      };
      const root = host.getRootNode();
      observer.observe(root, options);
      if (root !== host.ownerDocument)
        observer.observe(host.ownerDocument, options);
    } else if (!track && internals.reconcileObserver) {
      internals.reconcileObserver.disconnect();
      internals.reconcileObserver = undefined;
    }
}

/** Watches a shadow root that holds the target so its changes are tracked. */
export function syncAnchorRootObserver(host: TooltipGuideHost, target: HTMLElement, signal: AbortSignal): void {
  const internals = getTooltipGuideInternals(host);
      const root = target.getRootNode();
        if (root !== host.ownerDocument && root !== host.getRootNode()) {
          const observer = new MutationObserver(internals.syncTargetTracking);
          observer.observe(root, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['hidden', 'style', 'class', 'aria-hidden'],
          });
          signal.addEventListener('abort', () => observer.disconnect(), {
            once: true,
          });
        }
}

/** Adds the input and help mode listeners to the target. */
export function syncAnchorListeners(host: TooltipGuideHost, target: HTMLElement, signal: AbortSignal): void {
  const internals = getTooltipGuideInternals(host);
        target.addEventListener('input', internals.input, { signal });
        target.addEventListener(
          'pointerenter',
          (event) => {
            if (host.helpMode && event.pointerType !== 'touch') {
              internals.helpPinned = false;
              void handleShowRequest(host, 'help');
            }
          },
          { signal },
        );
        target.addEventListener(
          'pointerleave',
          () => {
            if (internals.cause === 'help' && !internals.helpPinned)
              closeGuide(host, 'help');
          },
          { signal },
        );
        target.addEventListener(
          'click',
          () => {
            if (host.helpMode) {
              internals.helpPinned = true;
              void handleShowRequest(host, 'help');
            }
          },
          { signal },
        );
        target.addEventListener(
          'focusin',
          () => {
            if (host.helpMode) void handleShowRequest(host, 'help');
          },
          { signal },
        );
        target.addEventListener(
          'focusout',
          () => {
            if (internals.cause === 'help' && !internals.helpPinned)
              closeGuide(host, 'help');
          },
          { signal },
        );
}

/** Moves the listeners to a new target, or clears them when the guide stops tracking. */
export function syncAnchorTracking(host: TooltipGuideHost, track: boolean, target: HTMLElement | undefined): void {
  const internals = getTooltipGuideInternals(host);
    if (track && target !== internals.target) {
      internals.anchorListening?.abort();
      internals.anchorListening = undefined;
      internals.target = target;
      if (target) {
        const signal = (internals.anchorListening = new AbortController()).signal;
        syncAnchorRootObserver(host, target, signal);
        syncAnchorListeners(host, target, signal);
      }
    } else if (!track) {
      internals.anchorListening?.abort();
      internals.anchorListening = undefined;
      internals.target = undefined;
    }
}

/** Closes the guide while waiting for a missing target, or shows it again once the target returns. */
export function syncAnchorWait(host: TooltipGuideHost, target: HTMLElement | undefined): void {
  const internals = getTooltipGuideInternals(host);
    if (!target && internals.visible) {
      internals.pending = internals.resume = host.waitForTarget;
      internals.waitingCause = internals.pending ? 'target' : undefined;
      closeGuide(host, 'target', internals.pending);
    } else if (target && internals.pending && internals.waitingCause) {
      const cause = internals.waitingCause;
      internals.waitingCause = undefined;
      void handleShowRequest(host, cause);
    }
}

/** Runs the panel step of the guide. */
export function getPanel(host: TooltipGuideHost): HTMLElement | null {
    return host.renderRoot.querySelector<HTMLElement>('[part=panel]');
  }

/** Runs the popover step of the guide. */
export function togglePopover(host: TooltipGuideHost, element: HTMLElement | null, open: boolean): void {
    if (
      !element ||
      typeof element.showPopover !== 'function' ||
      !element.isConnected
    )
      return;
    try {
      if (open && !element.matches(':popover-open')) {
        element.setAttribute('popover', 'manual');
        element.showPopover();
      } else if (!open && element.matches(':popover-open')) {
        element.hidePopover();
        element.removeAttribute('popover');
      }
    } catch {
      element.removeAttribute('popover');
    }
  }
