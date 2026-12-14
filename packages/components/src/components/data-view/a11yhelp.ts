import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';
import { isEditable } from './a11ynav.js';

interface HelpHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  layout: string;
  readonly shadowRoot: ShadowRoot | null;
}

/** Bindings the author cannot disable (APG required keys). */
export const REQUIRED_BINDINGS = ['arrows', 'tab'] as const;

const DEFAULTS: Record<string, string> = {
  arrows: 'Arrow keys',
  home: 'Home / End',
  page: 'Page Up / Page Down',
  typeahead: 'Type characters',
  select: 'Space',
  selectAll: 'Ctrl+A',
  activate: 'Enter',
  tab: 'Tab',
  help: '?',
};

const LABELS: Record<string, string> = {
  arrows: 'Move between items',
  home: 'First or last item',
  page: 'Move a screenful',
  typeahead: 'Jump to an item by name',
  select: 'Toggle selection',
  selectAll: 'Select all items',
  activate: 'Open or activate',
  tab: 'Leave the view',
  help: 'Show this help',
};

/** Active bindings: defaults overlaid by keyBindings; false removes (not required ones). */
export function activeBindings(host: HelpHost): [string, string, string][] {
  const custom = host.a11y?.keyBindings ?? {};
  const messages = host.a11y?.messages ?? {};
  const rtl = getComputedStyle(host).direction === 'rtl';
  const out: [string, string, string][] = [];
  for (const [id, base] of Object.entries(DEFAULTS)) {
    const override = custom[id];
    const required = (REQUIRED_BINDINGS as readonly string[]).includes(id);
    if (override === false && !required) continue;
    if (id === 'typeahead' && host.a11y?.typeAhead === false) continue;
    let keys = typeof override === 'string' ? override : base;
    if (id === 'arrows' && rtl) keys += ' (Left and Right mirrored)';
    out.push([id, messages[LABELS[id]!] ?? LABELS[id]!, keys]);
  }
  return out;
}

const returns = new WeakMap<object, HTMLElement | null>();

export function openShortcutHelp(host: HelpHost): HTMLElement | undefined {
  const root = host.shadowRoot;
  if (!root) return undefined;
  closeShortcutHelp(host);
  const origin = (root.activeElement as HTMLElement | null) ?? null;
  returns.set(host, origin);
  const dialog = document.createElement('div');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('data-war-help', '');
  dialog.setAttribute(
    'aria-label',
    host.a11y?.messages?.['Keyboard shortcuts'] ?? 'Keyboard shortcuts',
  );
  dialog.tabIndex = -1;
  const lang = host.a11y?.locale;
  if (lang) dialog.lang = lang;
  const list = document.createElement('dl');
  for (const [, label, keys] of activeBindings(host)) {
    const term = document.createElement('dt');
    term.textContent = label;
    const def = document.createElement('dd');
    def.textContent = keys;
    list.append(term, def);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = host.a11y?.messages?.Close ?? 'Close';
  close.addEventListener('click', () => closeShortcutHelp(host));
  dialog.append(list, close);
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeShortcutHelp(host);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      close.focus();
    }
  });
  root.append(dialog);
  close.focus();
  return dialog;
}

export function closeShortcutHelp(host: HelpHost): void {
  const dialog = host.shadowRoot?.querySelector('[data-war-help]');
  if (!dialog) return;
  dialog.remove();
  returns.get(host)?.focus();
  returns.delete(host);
}

const installed = new WeakSet<object>();

export function syncHelp(host: HelpHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  host.addEventListener('keydown', (event) => {
    const options = host.a11y;
    if (options?.shortcutHelp === false || options?.keyBindings?.help === false)
      return;
    if (event.key !== '?' || event.ctrlKey || event.metaKey || event.altKey)
      return;
    if (isEditable(event.composedPath()[0])) return;
    if (host.shadowRoot?.querySelector('[data-war-help]')) return;
    event.preventDefault();
    openShortcutHelp(host);
  });
}

registerDataViewFeatures({
  syncHelp: syncHelp,
  openShortcutHelp: openShortcutHelp,
  closeShortcutHelp: closeShortcutHelp,
});
