import { loadFloatingOnUse } from '../../controllers/overlay/floating-loader.js';
import type { VirtualElement } from '@floating-ui/dom';
import { applyBinding } from './tooltip-binding.js';
import { isComposedAncestor, resolveTooltipElement } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { createVirtualReference } from './tooltip-placement-reference.js';
import { applyCloseIfIdle } from './tooltip-pointer.js';

/** Handles fieldBlur callback for WarTooltip. */
export function handleFieldBlur(host: TooltipHost, event: FocusEvent): void {
  const internals = getTooltipInternals(host);
  if (event.relatedTarget === internals.source) return;
  applyCloseIfIdle(host, 'focus', 0);
}

/** Executes syncNativeTitle for WarTooltip. */
export function syncNativeTitle(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const source = internals.source;
  const title = internals.nativeTitle;
  if (title && (!host.progressive || title.target !== source)) {
    if (!title.target.hasAttribute('title'))
      title.target.setAttribute('title', title.value);
    internals.nativeTitle = undefined;
  }
  const value = host.progressive ? source?.getAttribute('title') : undefined;
  if (value && source) {
    internals.nativeTitle = { target: source, value };
    source.removeAttribute('title');
  }
}

/** Executes panel for WarTooltip. */
export function handlePanel(host: TooltipHost): HTMLElement | undefined {
  return (
    host.renderRoot.querySelector<HTMLElement>('[part~=tooltip]') ?? undefined
  );
}

/** Executes wrapper for WarTooltip. */
export function handleWrapper(host: TooltipHost): HTMLElement | undefined {
  return (
    host.renderRoot.querySelector<HTMLElement>('[part=trigger]') ?? undefined
  );
}

/** Executes anchorReference for WarTooltip. */
export function getAnchorReference(host: TooltipHost): HTMLElement | VirtualElement | undefined {
  const internals = getTooltipInternals(host);
  if (host.pattern === 'chart' && internals.chartPoint && internals.source) {
    const point = internals.chartPoint;
    const source = internals.source;
    return {
      contextElement: source,
      getBoundingClientRect: () => {
        const rect = source.getBoundingClientRect();
        return DOMRect.fromRect({
          x: rect.left + rect.width * point.x,
          y: rect.top + rect.height * point.y,
        });
      },
    };
  }
  if (host.virtualAnchor)
    return createVirtualReference(host.virtualAnchor, internals.source);
  const anchor = host.anchor;
  if (
    anchor &&
    typeof anchor === 'object' &&
    'x' in anchor &&
    'y' in anchor &&
    !(anchor instanceof HTMLElement)
  ) {
    if (!Number.isFinite(anchor.x) || !Number.isFinite(anchor.y))
      return undefined;
    return {
      getBoundingClientRect: () =>
        DOMRect.fromRect({ x: anchor.x, y: anchor.y }),
    };
  }
  return anchor instanceof HTMLElement
    ? resolveTooltipElement(host, anchor)
    : internals.source;
}

/** Executes resetDelegation for WarTooltip. */
export function applyDelegationReset(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  internals.delegation?.abort();
  internals.delegation = undefined;
  internals.delegateRoot = internals.delegateSource = undefined;
}

/** Rebinds when the delegated source leaves the delegate root. */
function syncDelegateRemoval(host: TooltipHost, root: HTMLElement, signal: AbortSignal) {
  const internals = getTooltipInternals(host);
  const removal = new MutationObserver(() => {
    const source = internals.delegateSource;
    if (
      source &&
      (!source.isConnected || !isComposedAncestor(root, source))
    ) {
      internals.delegateSource = undefined;
      applyBinding(host);
    }
  });
  removal.observe(root, { subtree: true, childList: true });
  signal.addEventListener('abort', () => removal.disconnect(), {
    once: true,
  });
}

/** Forwards pointer down, click and context menu of the selected delegate. */
function applyDelegatePressListeners(host: TooltipHost, root: HTMLElement, options: { signal: AbortSignal; capture: boolean }) {
  const internals = getTooltipInternals(host);
  root.addEventListener(
    'pointerdown',
    (event) => {
      if (isDelegateSelected(host, event)) internals.pointerDown(event);
    },
    options,
  );
  root.addEventListener(
    'click',
    (event) => {
      if (isDelegateSelected(host, event)) internals.click(event);
    },
    options,
  );
  root.addEventListener(
    'contextmenu',
    (event) => {
      if (isDelegateSelected(host, event)) internals.contextMenu(event);
    },
    options,
  );
}

/** Forwards pointer and focus events of the selected delegate to the trigger handlers. */
function applyDelegateListeners(host: TooltipHost, root: HTMLElement, options: { signal: AbortSignal; capture: boolean }) {
  const internals = getTooltipInternals(host);
  loadFloatingOnUse(root);
  root.addEventListener(
    'pointerover',
    (event) => {
      if (isDelegateSelected(host, event)) internals.enterTrigger(event);
    },
    options,
  );
  root.addEventListener(
    'pointerout',
    (event) => {
      if (hasLeftDelegate(host, event)) internals.leaveTrigger(event);
    },
    options,
  );
  root.addEventListener(
    'focusin',
    (event) => {
      if (isDelegateSelected(host, event)) internals.focusTrigger(event);
    },
    options,
  );
  root.addEventListener(
    'focusout',
    (event) => {
      if (hasLeftDelegate(host, event)) internals.blurTrigger(event);
    },
    options,
  );
  applyDelegatePressListeners(host, root, options);
}

/** Executes syncDelegation for WarTooltip. */
export function syncDelegation(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const root = host.delegate
    ? resolveTooltipElement(host, host.delegate)
    : undefined;
  const selector =
    host.selector?.trim() ||
    (host.pattern === 'table'
      ? '[data-tooltip], [data-tooltip-overflow]'
      : '');
  if (root === internals.delegateRoot && selector === internals.delegateSelector)
    return;
  applyDelegationReset(host);
  internals.delegateSelector = selector;
  if (!root || !selector || !host.isConnected) return;
  try {
    root.matches(selector);
  } catch {
    return;
  }
  internals.delegateRoot = root;
  const signal = (internals.delegation = new AbortController()).signal;
  const options = { signal, capture: true };
  syncDelegateRemoval(host, root, signal);
  applyDelegateListeners(host, root, options);
}

/** Executes selectDelegate for WarTooltip. */
export function isDelegateSelected(host: TooltipHost, event: Event): boolean {
  const internals = getTooltipInternals(host);
  const path = event.composedPath();
  const root = internals.delegateRoot;
  if (!root) return false;
  const end = path.indexOf(root);
  if (end < 1) return false;
  const source = path
    .slice(0, end)
    .find(
      (target): target is HTMLElement =>
        target instanceof HTMLElement &&
        target.matches(internals.delegateSelector),
    );
  if (!source) return false;
  if (source !== internals.delegateSource || source !== internals.source) {
    internals.delegateSource = source;
    applyBinding(host);
  }
  return true;
}

/** Executes leftDelegate for WarTooltip. */
export function hasLeftDelegate(host: TooltipHost, event: MouseEvent | FocusEvent): boolean {
  const internals = getTooltipInternals(host);
  const source = internals.delegateSource;
  return Boolean(
    source &&
    event.composedPath().includes(source) &&
    !(
      event.relatedTarget instanceof Node &&
      isComposedAncestor(source, event.relatedTarget)
    ),
  );
}
