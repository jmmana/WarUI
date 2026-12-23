import type * as Responsive from './features/responsive.js';
import { WAR_ICON_BUTTON_STATES, iconButtonStateNames } from './icon-button-theme.js';
import type { WarIconState } from './icon-button-types.js';
import type { IconButtonHost } from './icon-button-host.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Executes setFact for WarIconButton. */
export function setFact(host: IconButtonHost, name: 'hovered' | 'focused', on: boolean): void {
  host.facts[name] = on;
  host.syncStates();
}

/** Writes `data-state` and the custom states in one pass. */
export function syncStates(host: IconButtonHost): void {
  const names = iconButtonStateNames({
    ...host.facts,
    active: host.active,
    toggle: host.toggle,
    disabled: host.hardDisabled,
    loading: host.busy,
    hasIcon: Boolean(host.icon || host.image || host.hasSlotted),
    hasLabel: Boolean(host.label && (host.showLabel || host.hasSlotted)),
  });
  const key = names.join(' ');
  if (key === host.shownStates) return;
  host.shownStates = key;
  const set = getCustomStates(host.internals);
  for (const name of WAR_ICON_BUTTON_STATES) {
    try {
      if (names.includes(name)) set?.add(name);
      else set?.delete(name);
    } catch {
      /* CustomStateSet unsupported */
    }
  }
  if (key) host.setAttribute('data-state', key);
  else host.removeAttribute('data-state');
}

/** Computes iconState for WarIconButton. */
export function iconState(host: IconButtonHost): WarIconState {
  return host.view.state;
}

/** Computes form for WarIconButton. */
export function form(host: IconButtonHost): HTMLFormElement | null {
  if (host.internals) return host.internals.form;
  const id = host.getAttribute('form');
  const owner = id
    ? host.ownerDocument.getElementById(id)
    : host.closest('form');
  return owner instanceof HTMLFormElement ? owner : null;
}

/** Executes formDisabledCallback for WarIconButton. */
export function formDisabledCallback(host: IconButtonHost, disabled: boolean): void {
  host.disabledByForm = disabled;
}

/** Executes play for WarIconButton. */
export function play(host: IconButtonHost): boolean {
  if (host.animation === 'none' || host.prefersReducedMotion()) return false;
  host.animationRun++;
  host.requestUpdate();
  return true;
}

/** Executes prefersReducedMotion for WarIconButton. */
export function prefersReducedMotion(host: IconButtonHost): boolean {
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  return (
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    )?.matches === true
  );
}

/** Watches the media width under which the label collapses. */
export function watchWidth(host: IconButtonHost): void {
  host.stopWidth?.();
  host.stopWidth = undefined;
  const min = host.labelMinWidthPx;
  const query =
    min !== undefined && Number.isFinite(min) && min > 0
      ? host.ownerDocument.defaultView?.matchMedia?.(`(min-width: ${min}px)`)
      : undefined;
  if (!query || !host.isConnected) {
    host.labelNarrow = false;
    return;
  }
  const sync = (): void => {
    host.labelNarrow = !query.matches;
  };
  sync();
  query.addEventListener('change', sync);
  const stop = (): void => {
    query.removeEventListener('change', sync);
    host.disposables.delete(stop);
  };
  host.disposables.add(stop);
  host.stopWidth = stop;
}

/** Defers the icon until the host is visible when `lazy` is set. */
export function watchVisibility(host: IconButtonHost): void {
  host.stopVisible?.();
  host.stopVisible = undefined;
  if (!host.lazy || host.visible || !host.isConnected) return;
  const View = host.ownerDocument.defaultView?.IntersectionObserver;
  if (!View) {
    host.visible = true;
    return;
  }
  const observer = new View((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      host.visible = true;
      stop();
    }
  });
  const stop = (): void => {
    observer.disconnect();
    host.disposables.delete(stop);
  };
  observer.observe(host);
  host.disposables.add(stop);
  host.stopVisible = stop;
}

/** Tells whether the button is disabled by itself or by its form. */
export function hardDisabled(host: IconButtonHost): boolean {
  return host.disabled || host.disabledByForm;
}

/** Computes nativeBase for WarIconButton. */
export function nativeBase(host: IconButtonHost): HTMLElement | null {
  return host.shadowRoot?.querySelector<HTMLElement>('[part=base]') ?? null;
}

/** Executes storage for WarIconButton. */
export function storage(host: IconButtonHost): Storage | undefined {
  try {
    const view = host.ownerDocument.defaultView;
    return host.persistStorage === 'session'
      ? view?.sessionStorage
      : view?.localStorage;
  } catch {
    return undefined;
  }
}

/** Executes saveToggle for WarIconButton. */
export function saveToggle(host: IconButtonHost, active: boolean): void {
  const key = host.persistKey;
  if (!key) return;
  try {
    host.storage()?.setItem(`war-icon-button:${key}`, String(active));
  } catch {
    /* storage is optional */
  }
}

/** Executes restoreToggle for WarIconButton. */
export function restoreToggle(host: IconButtonHost): void {
  const key = host.persistKey;
  if (!key || !host.toggle || host.controlled) return;
  try {
    const raw = host.storage()?.getItem(`war-icon-button:${key}`);
    if (raw === 'true' || raw === 'false') host.active = raw === 'true';
  } catch {
    /* storage is optional */
  }
}

/** Executes watchResponsive for WarIconButton. */
export function watchResponsive(host: IconButtonHost): void {
  host.stopResponsive?.();
  host.stopResponsive = host.feature<typeof Responsive>('responsive')?.watch(
    host,
    host.responsive,
  );
}

/** A task is running: dismissals are refused. */
export function busy(host: IconButtonHost): boolean {
  return host.loading || host.pending;
}
