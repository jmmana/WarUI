import { layerCss } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

type Key = string | number;

interface StateHost extends HTMLElement {
  theme?: WarDataViewTheme;
  keyField: string;
  data?: Record<string, unknown>[];
  readonly shadowRoot: ShadowRoot | null;
}

/** Token-driven state appearance: hover, selected, inactive, disabled, focus. */
export const STATES_CSS = `
@media (hover: hover){
  :host([data-war-hover='row']) [data-war-row]:hover:not([aria-selected='true']):not([data-disabled]),
  :host([data-war-hover='both']) [data-war-row]:hover:not([aria-selected='true']):not([data-disabled]){background:var(--war-dv-row-hover-bg,var(--war-color-surface-subtle))}
  :host([data-war-hover='cell']) [role='gridcell']:hover:not([data-disabled] *),
  :host([data-war-hover='both']) [role='gridcell']:hover:not([data-disabled] *){background:var(--war-dv-cell-hover-bg,var(--war-color-surface-variant))}
  :host([data-war-hover]:not([data-war-hover='none'])) [role='columnheader']:hover{background:var(--war-dv-header-hover-bg,var(--war-color-surface-subtle))}
  [data-war-row][aria-selected='true']:hover{background:var(--war-dv-selected-hover-bg,color-mix(in srgb,var(--war-dv-selected-bg,var(--war-color-primary-container)) 80%,var(--war-color-on-surface)))}
}
[data-war-row][aria-selected='true']{background:var(--war-dv-selected-bg,var(--war-color-primary-container));color:var(--war-dv-selected-fg,var(--war-color-on-primary-container))}
[data-war-row][aria-selected='true']:focus-visible{box-shadow:inset 0 0 0 var(--war-dv-focus-ring-width,2px) var(--war-dv-focus-ring-color,var(--war-color-focus-ring))}
:host([data-war-inactive]) [data-war-row][aria-selected='true']{background:var(--war-dv-selected-inactive-bg,var(--war-color-surface-variant));color:var(--war-color-on-surface)}
[data-war-row][data-in-range]{outline:1px solid var(--war-dv-range-border-color,var(--war-color-primary))}
[data-war-row][data-disabled]{opacity:var(--war-dv-disabled-opacity,0.7);color:var(--war-dv-disabled-fg,inherit);cursor:not-allowed}
:host([data-war-disabled]) [data-war-row]{cursor:not-allowed}
:host([data-war-focus-ring='visible']) [data-war-row]:focus:not(:focus-visible){outline:none;box-shadow:none}
:host([data-war-focus-ring='always']) [data-war-row]:focus{outline:var(--war-dv-focus-ring-width,2px) solid var(--war-dv-focus-ring-color,var(--war-color-focus-ring));outline-offset:var(--war-dv-focus-ring-offset,2px)}
`;

const bound = new WeakSet<HTMLElement>();

/** True when the row is disabled by theme.disabled or theme.isRowDisabled. */
export function isDisabledRow(host: StateHost, key: Key): boolean {
  if (host.theme?.disabled) return true;
  const check = host.theme?.isRowDisabled;
  if (!check) return false;
  const item = host.data?.find(
    (row) => String(row[host.keyField]) === String(key),
  );
  return item ? check(item, key) : false;
}

function bind(host: StateHost, root: ShadowRoot): void {
  if (bound.has(host)) return;
  bound.add(host);
  const block = (event: Event): void => {
    const row = (event.target as HTMLElement).closest?.<HTMLElement>(
      '[data-war-row][data-disabled]',
    );
    if (!row) return;
    if (event instanceof KeyboardEvent && !/^( |Enter)$/.test(event.key))
      return;
    if (host.theme?.disabled && event.type === 'keydown') return;
    event.stopPropagation();
  };
  for (const type of ['click', 'dblclick', 'keydown'])
    root.addEventListener(type, block, true);
  const mark = (target: EventTarget | null, on: boolean): void => {
    const element = target as HTMLElement | null;
    if (!element?.toggleAttribute) return;
    root
      .querySelector('[data-focus-visible]')
      ?.removeAttribute('data-focus-visible');
    if (on && element.matches(':focus-visible'))
      element.setAttribute('data-focus-visible', '');
  };
  root.addEventListener('focusin', (event) => mark(event.target, true));
  root.addEventListener('focusout', (event) => mark(event.target, false));
  root.addEventListener('pointerover', (event) => {
    (event.target as HTMLElement)
      .closest?.('[data-war-row]')
      ?.setAttribute('data-hover', '');
  });
  root.addEventListener('pointerout', (event) => {
    (event.target as HTMLElement)
      .closest?.('[data-war-row]')
      ?.removeAttribute('data-hover');
  });
  host.addEventListener('focusin', () =>
    host.removeAttribute('data-war-inactive'),
  );
  host.addEventListener('focusout', (event) => {
    const next = (event as FocusEvent).relatedTarget as Node | null;
    if (!next || (!host.contains(next) && !host.shadowRoot?.contains(next)))
      host.setAttribute('data-war-inactive', '');
  });
}

export function syncStates(host: StateHost): void {
  const theme = host.theme;
  const root = host.shadowRoot;
  if (!theme || !root) return;
  if (!root.querySelector('style[data-war-states]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-states', '');
    style.textContent = layerCss(host, 'states', STATES_CSS);
    root.append(style);
  }
  bind(host, root);
  const set = (name: string, value: string | undefined): void => {
    if (value) host.setAttribute(name, value);
    else host.removeAttribute(name);
  };
  set('data-war-hover', theme.hoverMode);
  set('data-war-focus-ring', theme.focusRingMode);
  host.toggleAttribute('data-war-disabled', !!theme.disabled);
  for (const row of root.querySelectorAll<HTMLElement>(
    '[data-war-row][data-key]',
  )) {
    const key = row.getAttribute('data-key') ?? '';
    row.toggleAttribute(
      'data-selected',
      row.getAttribute('aria-selected') === 'true',
    );
    const off = isDisabledRow(host, key);
    row.toggleAttribute('data-disabled', off);
    if (off) row.setAttribute('aria-disabled', 'true');
    else if (
      row.hasAttribute('aria-disabled') &&
      row.hasAttribute('data-disabled-owned') === false
    )
      row.removeAttribute('aria-disabled');
  }
}

registerDataViewFeatures({ syncStates, isDisabledRow });
