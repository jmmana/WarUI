import type { SpinnerHost } from './spinner-host.js';
import { labelText } from './spinner-messages-render-state.js';
import { setHostVar } from './spinner-updated-layout.js';

/** Executes setPositioned for WarSpinner. */
export function setPositioned(host: SpinnerHost, element: HTMLElement | undefined): void {
  if (host.positioned?.element === element) return;
  if (host.positioned) host.positioned.element.style.position = host.positioned.previous;
  host.positioned = undefined;
  if (!element) return;
  const position = host.ownerDocument.defaultView?.getComputedStyle(element).position;
  if (position && position !== 'static') return;
  host.positioned = { element, previous: element.style.position };
  element.style.position = 'relative';
}

/** Executes trackRect for WarSpinner. */
export function syncRect(host: SpinnerHost, container: Element | undefined): void {
  host.rectCleanup?.();
  host.rectCleanup = undefined;
  if (!container) return;
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  const update = (): void => {
    const rect = container.getBoundingClientRect();
    const rtl = view.getComputedStyle(host).direction === 'rtl';
    const width = host.ownerDocument.documentElement.clientWidth || view.innerWidth;
    setHostVar(host, '--war-spinner-rect-top', `${rect.top}px`);
    setHostVar(host, 
      '--war-spinner-rect-start',
      `${rtl ? width - rect.right : rect.left}px`,
    );
    setHostVar(host, '--war-spinner-rect-inline', `${rect.width}px`);
    setHostVar(host, '--war-spinner-rect-block', `${rect.height}px`);
    setHostVar(host, 
      '--war-spinner-rect-radius',
      view.getComputedStyle(container).borderRadius || undefined,
    );
  };
  update();
  view.addEventListener('scroll', update, { capture: true, passive: true });
  view.addEventListener('resize', update);
  const observer =
    typeof ResizeObserver === 'function' ? new ResizeObserver(update) : undefined;
  observer?.observe(container);
  host.rectCleanup = () => {
    view.removeEventListener('scroll', update, { capture: true });
    view.removeEventListener('resize', update);
    observer?.disconnect();
    for (const name of [
      '--war-spinner-rect-top',
      '--war-spinner-rect-start',
      '--war-spinner-rect-inline',
      '--war-spinner-rect-block',
      '--war-spinner-rect-radius',
    ])
      setHostVar(host, name, undefined);
  };
}

/** Executes resolveButton for WarSpinner. */
export function resolveButton(host: SpinnerHost): HTMLElement | undefined {
  if (typeof HTMLElement === 'undefined') return undefined;
  const target = host.target;
  if (target instanceof HTMLElement) return target;
  if (typeof target === 'string' && target.trim() !== '') {
    try {
      const found = host.ownerDocument.querySelector(target.trim());
      if (found instanceof HTMLElement) return found;
    } catch {
      // Ignore invalid selectors.
    }
  }
  const ancestor = host.closest('button, [role="button"], war-button');
  if (ancestor instanceof HTMLElement) return ancestor;
  const child = host.querySelector(':scope > button, :scope > [role="button"], :scope > war-button');
  if (child instanceof HTMLElement) return child;
  return undefined;
}

/** Computes resolvedButtonLabelMode for WarSpinner. */
export function resolvedButtonLabelMode(host: SpinnerHost): 'keep' | 'hide' | 'replace' {
  const raw = (host.labelWhileLoading ?? 'keep').trim();
  if (raw === '' || raw === 'keep') return 'keep';
  if (raw === 'hide') return 'hide';
  return 'replace';
}

/** Computes resolvedButtonLoadingText for WarSpinner. */
export function getResolvedButtonLoadingText(host: SpinnerHost): string {
  const raw = (host.labelWhileLoading ?? '').trim();
  if (raw === '' || raw === 'keep' || raw === 'hide') return '';
  if (raw === 'replace' || raw === 'change') return labelText(host);
  return raw;
}

/** Executes syncButton for WarSpinner. */
export function syncButton(host: SpinnerHost): void {
  if (!host.buttonMode || !host.presented || !host.isConnected) {
    host.pendingButtonWidth = undefined;
    host.buttonScope.release();
    return;
  }
  const button = resolveButton(host);
  if (!button || button === host) {
    host.pendingButtonWidth = undefined;
    host.buttonScope.release();
    return;
  }
  const mode = resolvedButtonLabelMode(host);
  host.buttonScope.apply(button, {
    preserveWidth: host.preserveWidth !== false,
    lockInlineSize: mode !== 'keep',
    width: host.pendingButtonWidth,
    hideSiblings: !host.wrapped && mode !== 'keep',
    owner: host,
  });
  host.pendingButtonWidth = undefined;
}

/** Executes resolveAnchor for WarSpinner. */
export function resolveAnchor(host: SpinnerHost): Element | undefined {
  const anchor = host.anchor;
  if (typeof Element !== 'undefined' && anchor instanceof Element) return anchor;
  if (typeof anchor === 'string' && anchor.trim() !== '') {
    try {
      return host.ownerDocument.querySelector(anchor.trim()) ?? undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
}
