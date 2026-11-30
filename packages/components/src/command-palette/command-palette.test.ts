import { afterEach, expect, test, vi } from 'vitest';
import { WarCommandPalette } from './command-palette.js';

vi.mock('@floating-ui/dom', async (importActual) => ({
  ...(await importActual<typeof import('@floating-ui/dom')>()),
  autoUpdate: () => () => undefined,
}));

const ITEMS = [
  { id: 'new', label: 'New file' },
  { id: 'open', label: 'Open settings' },
  { id: 'theme', label: 'Toggle theme' },
];

afterEach(() => document.body.replaceChildren());

function query<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

async function mount(props: Partial<WarCommandPalette> = {}) {
  const palette = document.createElement('war-command-palette');
  palette.items = ITEMS;
  Object.assign(palette, props);
  document.body.append(palette);
  await palette.updateComplete;
  return palette;
}

function record(palette: WarCommandPalette): boolean[] {
  const changes: boolean[] = [];
  palette.addEventListener('war-open-change', (event) =>
    changes.push((event as CustomEvent<{ open: boolean }>).detail.open),
  );
  return changes;
}

const frame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function anchorInput(): HTMLInputElement {
  const input = document.createElement('input');
  input.getBoundingClientRect = () => ({ width: 300 }) as DOMRect;
  document.body.append(input);
  return input;
}

function enter(target: Element): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
  );
}

// ---- F01 modal ----------------------------------------------------------

test('modal mode renders a dialog and emits one openChange per transition', async () => {
  const palette = await mount();
  const changes = record(palette);
  const dialog = query<HTMLDialogElement>(palette, 'dialog');
  expect(dialog.getAttribute('role')).toBe('dialog');
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  expect(dialog.getAttribute('aria-label')).toBe('Command palette');
  expect(dialog.open).toBe(false);
  palette.show();
  palette.show();
  await palette.updateComplete;
  expect(dialog.open).toBe(true);
  expect(changes).toEqual([true]);
  palette.hide();
  await palette.updateComplete;
  expect(dialog.open).toBe(false);
  expect(changes).toEqual([true, false]);
});

test('modal mode focuses the search input, traps Tab and restores focus on close', async () => {
  const trigger = document.createElement('button');
  document.body.append(trigger);
  trigger.focus();
  const palette = await mount();
  palette.show();
  await palette.updateComplete;
  await frame();
  const input = query<HTMLInputElement>(palette, 'input');
  expect(document.activeElement).toBe(input);
  const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
  input.dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(input);
  palette.hide();
  await palette.updateComplete;
  expect(document.activeElement).toBe(trigger);
});

test('closing after the trigger was removed does not throw', async () => {
  const trigger = document.createElement('button');
  document.body.append(trigger);
  trigger.focus();
  const palette = await mount();
  palette.show();
  await palette.updateComplete;
  trigger.remove();
  expect(() => palette.hide()).not.toThrow();
  await palette.updateComplete;
});

test('Escape (native cancel) closes the dialog only when closeOnEscape is on', async () => {
  const palette = await mount();
  const dialog = query<HTMLDialogElement>(palette, 'dialog');
  palette.closeOnEscape = false;
  palette.show();
  await palette.updateComplete;
  const blocked = new Event('cancel', { cancelable: true });
  dialog.dispatchEvent(blocked);
  expect(blocked.defaultPrevented).toBe(true);
  await palette.updateComplete;
  expect(dialog.open).toBe(true);
  palette.closeOnEscape = true;
  dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
  await palette.updateComplete;
  expect(dialog.open).toBe(false);
});

test('controlled open only emits openChange and stays open until the consumer updates it', async () => {
  const palette = await mount();
  palette.open = true;
  await palette.updateComplete;
  const changes = record(palette);
  const dialog = query<HTMLDialogElement>(palette, 'dialog');
  expect(dialog.open).toBe(true);
  dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
  await palette.updateComplete;
  expect(changes).toEqual([false]);
  expect(palette.open).toBe(true);
  expect(dialog.open).toBe(true);
  palette.open = false;
  await palette.updateComplete;
  expect(dialog.open).toBe(false);
});

test('selecting an item closes a modal palette only when closeOnSelect is on', async () => {
  const palette = await mount();
  const selected: string[] = [];
  palette.addEventListener('war-select', (event) =>
    selected.push((event as CustomEvent<{ item: { id: string } }>).detail.item.id),
  );
  const changes = record(palette);
  palette.closeOnSelect = false;
  palette.show();
  await palette.updateComplete;
  enter(query(palette, 'input'));
  await palette.updateComplete;
  expect(selected).toEqual(['new']);
  expect(palette.open).toBe(true);
  palette.closeOnSelect = true;
  enter(query(palette, 'input'));
  await palette.updateComplete;
  expect(palette.open).toBe(false);
  expect(changes).toEqual([true, false]);
});

// ---- F02 inline ---------------------------------------------------------

test('inline mode renders in flow with combobox and listbox, no dialog or panel', async () => {
  const palette = await mount({ mode: 'inline' });
  expect(palette.querySelector('dialog')).toBeNull();
  expect(palette.querySelector('[role="dialog"]')).toBeNull();
  expect(palette.querySelector('[data-part="panel"]')).toBeNull();
  const combobox = query<HTMLInputElement>(palette, '[role="combobox"]');
  const listbox = query<HTMLElement>(palette, '[role="listbox"]');
  expect(combobox.getAttribute('aria-controls')).toBe(listbox.id);
  expect(combobox.getAttribute('aria-activedescendant')).toBe(
    query(palette, '[role="option"]').id,
  );
});

test('inline mode ignores open APIs and never closes on select', async () => {
  const palette = await mount({ mode: 'inline' });
  const changes = record(palette);
  const selected = vi.fn();
  palette.addEventListener('war-select', selected);
  palette.show();
  palette.hide();
  palette.toggle();
  enter(query(palette, 'input'));
  await palette.updateComplete;
  expect(changes).toEqual([]);
  expect(selected).toHaveBeenCalledOnce();
  expect(palette.open).toBe(false);
  expect(query(palette, '[role="listbox"]')).toBeTruthy();
});

test('inline mode only takes focus on mount when autoFocus is set', async () => {
  const before = document.createElement('button');
  document.body.append(before);
  before.focus();
  const quiet = await mount({ mode: 'inline', autoFocus: false });
  expect(document.activeElement).toBe(before);
  const focused = await mount({ mode: 'inline', autoFocus: true });
  expect(document.activeElement).toBe(query(focused, 'input'));
  expect(quiet.contains(document.activeElement)).toBe(false);
});

test('multiple inline palettes use unique ARIA ids', async () => {
  const first = await mount({ mode: 'inline' });
  const second = await mount({ mode: 'inline' });
  const ids = [...first.querySelectorAll('[id]'), ...second.querySelectorAll('[id]')].map(
    (element) => element.id,
  );
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});

// ---- F03 popover --------------------------------------------------------

test('popover opens from the anchor, wires ARIA, matches anchor width and keeps focus out', async () => {
  const input = anchorInput();
  const palette = await mount({ mode: 'popover', anchor: input, matchAnchorWidth: true });
  const changes = record(palette);
  const panel = query<HTMLElement>(palette, '[data-part="panel"]');
  expect(panel.hidden).toBe(true);
  input.value = 'o';
  input.dispatchEvent(new Event('input'));
  await palette.updateComplete;
  expect(panel.hidden).toBe(false);
  expect(changes).toEqual([true]);
  expect(panel.style.width).toBe('300px');
  expect(panel.querySelector('input')).toBeNull();
  expect(input.getAttribute('role')).toBe('combobox');
  expect(input.getAttribute('aria-haspopup')).toBe('listbox');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  expect(input.getAttribute('aria-controls')).toBe(query(palette, '[role="listbox"]').id);
  expect(input.getAttribute('aria-activedescendant')).toBe(query(palette, '[role="option"]').id);
});

test('popover resolves a selector anchor and Escape closes it with one openChange', async () => {
  const input = anchorInput();
  input.id = 'search-anchor';
  const palette = await mount({ mode: 'popover', anchor: '#search-anchor' });
  const changes = record(palette);
  palette.show();
  await palette.updateComplete;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
  await palette.updateComplete;
  expect(query<HTMLElement>(palette, '[data-part="panel"]').hidden).toBe(true);
  expect(changes).toEqual([true, false]);
  expect(palette.open).toBe(false);
  expect(input.getAttribute('aria-expanded')).toBe('false');
});

test('popover closes on outside pointer only when closeOnOutsideClick is on', async () => {
  const input = anchorInput();
  const palette = await mount({ mode: 'popover', anchor: input, closeOnOutsideClick: false });
  palette.show();
  await palette.updateComplete;
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
  await palette.updateComplete;
  expect(palette.open).toBe(true);
  palette.closeOnOutsideClick = true;
  await palette.updateComplete;
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
  await palette.updateComplete;
  expect(palette.open).toBe(false);
});

test('popover closes and emits openChange(false) when the anchor is removed', async () => {
  const input = anchorInput();
  const palette = await mount({ mode: 'popover', anchor: input });
  const changes = record(palette);
  palette.show();
  await palette.updateComplete;
  input.remove();
  await tick();
  await palette.updateComplete;
  expect(query<HTMLElement>(palette, '[data-part="panel"]').hidden).toBe(true);
  expect(changes).toEqual([true, false]);
});

test('a non-input anchor gets a search input rendered inside the popover', async () => {
  const button = document.createElement('button');
  document.body.append(button);
  const palette = await mount({ mode: 'popover', anchor: button });
  button.click();
  await palette.updateComplete;
  expect(palette.open).toBe(true);
  expect(query(palette, '[data-part="panel"] input[role="combobox"]')).toBeTruthy();
  expect(button.getAttribute('aria-expanded')).toBe('true');
});