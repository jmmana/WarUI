import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

type Key = string | number;

interface ActionHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  itemInteractive?: boolean;
  readonly shadowRoot: ShadowRoot | null;
}

const INNER =
  'a[href],button,input,select,textarea,[tabindex],[contenteditable="true"]';
const installed = new WeakSet<object>();
const modes = new WeakMap<object, HTMLElement | null>();

export const DEFAULT_ACTION_HINT = 'Press Enter to interact';

const innerOf = (row: HTMLElement): HTMLElement[] =>
  [...row.querySelectorAll<HTMLElement>(INNER)].filter(
    (el) => !el.hasAttribute('disabled') && !el.hidden,
  );

const rowOf = (event: Event): HTMLElement | undefined =>
  (event.composedPath() as HTMLElement[]).find(
    (el) => el instanceof HTMLElement && el.matches?.('[data-war-row]'),
  );

function setMode(host: ActionHost, row: HTMLElement | null): void {
  const previous = modes.get(host) ?? null;
  if (previous === row) return;
  modes.set(host, row);
  for (const el of previous ? innerOf(previous) : []) el.tabIndex = -1;
  for (const el of row ? innerOf(row) : []) el.tabIndex = 0;
  host.dispatchEvent(
    new CustomEvent('war-action-mode-change', {
      detail: {
        key: (row ?? previous)?.getAttribute('data-key') as Key | null,
        mode: row ? 'action' : 'navigation',
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Escape leaves action mode; Tab cycles the controls inside the active row. */
function activeRowKeydown(host: ActionHost, event: KeyboardEvent, row: HTMLElement, origin: HTMLElement): void {
  if (event.key === 'Escape') {
    if (origin.closest('[aria-expanded="true"]')) return;
    event.preventDefault();
    event.stopPropagation();
    setMode(host, null);
    row.focus();
  } else if (event.key === 'Tab') {
    const inner = innerOf(row);
    if (!inner.length) return;
    const at = inner.indexOf(origin);
    const next = event.shiftKey
      ? at <= 0
        ? inner.length - 1
        : at - 1
      : at === inner.length - 1
        ? 0
        : at + 1;
    event.preventDefault();
    inner[next]?.focus();
  }
}

/** Enter/F2 on a row: open its link or enter action mode. */
function rowActionKeydown(host: ActionHost, event: KeyboardEvent, row: HTMLElement): void {
  const options = host.a11y;
  const keys = options?.actionModeKeys === 'f2' ? ['F2'] : ['Enter', 'F2'];
  const action = options?.defaultItemAction ?? 'enter-action-mode';
  if (event.key === 'Enter' && action === 'open-link') {
    const link = row.querySelector<HTMLElement>('a[href]');
    if (link) {
      event.preventDefault();
      link.click();
    }
    return;
  }
  if (event.key === 'Enter' && action === 'none') return;
  if (!keys.includes(event.key)) return;
  const inner = innerOf(row);
  if (!inner.length) return;
  event.preventDefault();
  setMode(host, row);
  if (
    inner.length === 1 &&
    event.key === 'Enter' &&
    action !== 'enter-action-mode'
  )
    inner[0]!.click();
  else inner[0]!.focus();
}

/** Routes a host keydown to the active-row or row-level handler. */
function actionKeydown(host: ActionHost, event: KeyboardEvent): void {
  if (!host.itemInteractive) return;
  const row = rowOf(event);
  if (!row) return;
  const origin = event.composedPath()[0] as HTMLElement;
  if (modes.get(host) === row && origin !== row)
    return activeRowKeydown(host, event, row, origin);
  if (origin !== row) return;
  rowActionKeydown(host, event, row);
}

/** Moves action mode with focus: leaving a row closes its mode. */
function actionFocusin(host: ActionHost, event: Event): void {
  if (!host.itemInteractive) return;
  const row = rowOf(event);
  const origin = event.composedPath()[0] as HTMLElement;
  if (!row) return;
  if (origin === row) {
    if (modes.get(host) && modes.get(host) !== row) setMode(host, null);
    return;
  }
  setMode(host, row);
}

function install(host: ActionHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  host.addEventListener('keydown', (event) => actionKeydown(host, event));
  host.addEventListener('focusin', (event) => actionFocusin(host, event));
}

export function syncAction(host: ActionHost): void {
  if (!host.itemInteractive) return;
  install(host);
  const root = host.shadowRoot;
  if (!root) return;
  let hint = root.querySelector<HTMLElement>('[data-war-action-hint]');
  if (!hint) {
    hint = document.createElement('span');
    hint.hidden = true;
    hint.id = 'war-action-hint';
    hint.setAttribute('data-war-action-hint', '');
    root.append(hint);
  }
  hint.textContent =
    host.a11y?.messages?.[DEFAULT_ACTION_HINT] ?? DEFAULT_ACTION_HINT;
  const active = modes.get(host) ?? null;
  for (const row of root.querySelectorAll<HTMLElement>('[data-war-row]')) {
    row.setAttribute('aria-describedby', hint.id);
    for (const el of innerOf(row)) el.tabIndex = row === active ? 0 : -1;
  }
}

registerDataViewFeatures({ syncAction: syncAction });
