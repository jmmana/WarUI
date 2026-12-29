import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { setDevMode } from '../../base/dev-warn.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => {
  setDevMode(false);
  document.body.replaceChildren();
});

const BAR = `<button>Add</button><input aria-label="Name"><select></select>
<textarea></textarea><div contenteditable="true" tabindex="0">note</div>
<button tabindex="-1">Skip</button><button disabled>Off</button><button>Done</button>`;

function makeToolbar(attributes: Record<string, string> = {}): HTMLElement {
  const bar = document.createElement('div');
  bar.innerHTML = BAR;
  for (const [name, value] of Object.entries(attributes))
    bar.setAttribute(name, value);
  document.body.append(bar);
  return bar;
}

const find = (bar: HTMLElement, selector: string) =>
  bar.querySelector<HTMLElement>(selector)!;

const buttonNamed = (bar: HTMLElement, name: string) =>
  [...bar.querySelectorAll('button')].find((b) => b.textContent === name)!;

/** Presses a key on the focused control; true when the toolbar took it. */
function press(
  target: HTMLElement,
  key: string,
  init: KeyboardEventInit = {},
): boolean {
  target.focus();
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

async function openEditing(
  bar: HTMLElement,
): Promise<[WarDashboardLayout, ReturnType<typeof createDashboardEditing>]> {
  const el = await makeDashboard({ editable: true });
  const editing = createDashboardEditing(el, {
    toolbar: bar,
    showLockButton: true,
  });
  await settleDashboard(el);
  return [el, editing];
}

describe('dashboard editing: toolbar', () => {
  it('leaves text fields, shortcuts and handled keys alone', async () => {
    const bar = makeToolbar();
    await openEditing(bar);
    for (const selector of ['input', 'select', 'textarea', '[contenteditable]'])
      for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End'])
        expect(press(find(bar, selector), key), `${selector} ${key}`).toBe(
          false,
        );
    const add = buttonNamed(bar, 'Add');
    for (const modifier of ['ctrlKey', 'metaKey', 'altKey'])
      expect(press(add, 'ArrowRight', { [modifier]: true })).toBe(false);
    add.addEventListener('keydown', (e) => e.preventDefault(), { once: true });
    press(add, 'ArrowRight');
    expect(document.activeElement).toBe(add);
  });

  it('skips disabled and tabindex -1 controls', async () => {
    const bar = makeToolbar();
    await openEditing(bar);
    press(buttonNamed(bar, 'Done'), 'ArrowLeft');
    expect(document.activeElement).toBe(find(bar, '[contenteditable]'));
    press(buttonNamed(bar, 'Done'), 'ArrowRight');
    expect(document.activeElement).toBe(buttonNamed(bar, 'Add'));
  });

  it('follows the reading direction', async () => {
    const bar = makeToolbar({ style: 'direction: rtl' });
    await openEditing(bar);
    press(buttonNamed(bar, 'Add'), 'ArrowLeft');
    expect(document.activeElement).toBe(find(bar, 'input'));
  });

  it('names the toolbar and gives it back as it was', async () => {
    const plain = makeToolbar();
    const [, first] = await openEditing(plain);
    expect(plain.getAttribute('role')).toBe('toolbar');
    expect(plain.getAttribute('aria-label')).toBe('Dashboard edit tools');
    first.close();
    expect(plain.hasAttribute('role')).toBe(false);
    expect(plain.hasAttribute('aria-label')).toBe(false);
    const named = makeToolbar({ role: 'group', 'aria-labelledby': 'x' });
    const [, second] = await openEditing(named);
    expect(named.getAttribute('role')).toBe('group');
    expect(named.hasAttribute('aria-label')).toBe(false);
    second.close();
    expect(named.getAttribute('role')).toBe('group');
    expect(named.getAttribute('aria-labelledby')).toBe('x');
  });

  it('moves focus to the dashboard when its control goes away', async () => {
    const bar = makeToolbar();
    const [el] = await openEditing(bar);
    const tile = () => el.shadowRoot!.querySelector('.tile[tabindex="0"]');
    buttonNamed(bar, 'Done').focus();
    el.setMode('view');
    await settleDashboard(el);
    expect(el.shadowRoot!.activeElement).toBe(tile());
    el.setMode('edit');
    await settleDashboard(el);
    el.querySelector<HTMLElement>('button[slot="actions-a"]')!.focus();
    el.setMode('view');
    await settleDashboard(el);
    expect(el.shadowRoot!.activeElement).toBe(tile());
  });

  it('leaves focus alone when it was elsewhere', async () => {
    const bar = makeToolbar();
    const [el] = await openEditing(bar);
    const outside = document.body.appendChild(document.createElement('button'));
    outside.focus();
    el.setMode('view');
    await settleDashboard(el);
    expect(document.activeElement).toBe(outside);
  });
});

describe('dashboard editing: lock rows', () => {
  it('flips the configured lock level', async () => {
    const cases = [
      ['static', 'static', true],
      ['position', 'draggable', false],
      ['size', 'resizable', false],
    ] as const;
    for (const [lockLevel, flag, value] of cases) {
      const el = await makeDashboard({ editable: true });
      createDashboardEditing(el, { lockLevel, showLockButton: true });
      await settleDashboard(el);
      const button = () =>
        el.querySelector<HTMLButtonElement>('button[slot="actions-a"]')!;
      button().click();
      await settleDashboard(el);
      expect(el.getPanel('a')![flag]).toBe(value);
      expect(button().getAttribute('aria-pressed')).toBe('true');
      el.toggleLock('a');
      await settleDashboard(el);
      expect(el.getPanel('a')![flag]).toBe(!value);
      expect(button().getAttribute('aria-pressed')).toBe('false');
      el.remove();
    }
  });

  it('ends a drag of the panel before its lock changes', async () => {
    const el = await makeDashboard({ editable: true });
    const editing = createDashboardEditing(el);
    await settleDashboard(el);
    const seen: string[] = [];
    el.addEventListener('war-drag-end', (e) =>
      seen.push(
        `end ${(e as CustomEvent<{ cancelled: boolean }>).detail.cancelled}`,
      ),
    );
    el.addEventListener('war-panel-lock-change', () => seen.push('lock'));
    const tile = el.shadowRoot!.querySelector<HTMLElement>('[data-id="a"]')!;
    tile.focus();
    press(tile, ' ');
    await settleDashboard(el);
    editing.setPanelLock('a', { locked: true });
    expect(seen).toEqual(['end true', 'lock']);
  });

  it('warns once about an unknown panel and changes nothing', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeDashboard({ editable: true });
    const editing = createDashboardEditing(el);
    const before = el.getLayout();
    expect(editing.setPanelLock('nobody', { locked: true })).toBe(false);
    el.toggleLock('nobody-else');
    expect(el.getLayout()).toEqual(before);
    expect(warn.mock.calls.join()).toContain('no panel "nobody"');
    expect(warn.mock.calls.join()).toContain('no panel "nobody-else"');
    warn.mockRestore();
  });
});
