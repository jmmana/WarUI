import { afterEach, expect, test, vi } from 'vitest';
import { WarIconButton } from './war-icon-button.js';
import { WarIconButtonGroup } from './war-icon-button-group.js';
import {
  clickIconButton,
  describeIconButton,
  expectIconButton,
  getIconButtonState,
  toggleIconButton,
} from './icon-button-testing.js';
import { parseResponsive } from './icon-button-actions.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.unstubAllGlobals();
});

function button(
  label: string,
  attrs: Record<string, string> = {},
): WarIconButton {
  const b = new WarIconButton();
  b.setAttribute('label', label);
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  return b;
}
async function group(
  attrs: Record<string, string> = {},
  labels = ['A', 'B', 'C'],
): Promise<{ g: WarIconButtonGroup; b: WarIconButton[] }> {
  const g = new WarIconButtonGroup();
  for (const [k, v] of Object.entries(attrs)) g.setAttribute(k, v);
  const b = labels.map((l) => button(l));
  g.append(...b);
  document.body.append(g);
  await g.updateComplete;
  await Promise.all(b.map((x) => x.updateComplete));
  return { g, b };
}
const key = (el: Element, k: string): void => {
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
};
const inner = (b: WarIconButton): HTMLElement =>
  b.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;

test('ICON-A04-F01 group reflects orientation and attached', async () => {
  const { g } = await group({ orientation: 'vertical', attached: '' });
  expect(g.getAttribute('role')).toBe('group');
  expect(g.hasAttribute('attached')).toBe(true);
  expect(g.getAttribute('orientation')).toBe('vertical');
});

test('ICON-A04-F02 toolbar has one tab stop and arrow keys with optional wrap', async () => {
  const { g, b } = await group({ toolbar: '', wrap: '' });
  expect(g.getAttribute('role')).toBe('toolbar');
  expect(b.map((x) => x.getAttribute('tab-stop'))).toEqual([
    'auto',
    'none',
    'none',
  ]);
  await Promise.all(b.map((x) => x.updateComplete));
  expect(inner(b[1]!).getAttribute('tabindex')).toBe('-1');
  key(b[0]!, 'ArrowRight');
  await g.updateComplete;
  expect(b.map((x) => x.getAttribute('tab-stop'))).toEqual([
    'none',
    'auto',
    'none',
  ]);
  key(b[1]!, 'End');
  key(b[2]!, 'ArrowRight');
  expect(b[0]!.getAttribute('tab-stop')).toBe('auto');
  const flat = await group({ toolbar: '' });
  key(flat.b[0]!, 'End');
  key(flat.b[2]!, 'ArrowRight');
  expect(flat.b[2]!.getAttribute('tab-stop')).toBe('auto');
});

test('ICON-A04-F03 overflow hides the lowest priority buttons, keeping order', async () => {
  const { g, b } = await group({ overflow: 'menu', 'overflow-limit': '2' });
  b[0]!.setAttribute('priority', '1');
  b[2]!.setAttribute('priority', '5');
  g.layout();
  await g.updateComplete;
  expect(b.map((x) => x.hasAttribute('hidden'))).toEqual([false, true, false]);
  const more = g.shadowRoot!.querySelector<HTMLElement>('[part=more]')!;
  expect(more).not.toBeNull();
  more.dispatchEvent(new CustomEvent('war-icon-button-click'));
  await g.updateComplete;
  const items = g.shadowRoot!.querySelectorAll('[part=menu] button');
  expect([...items].map((i) => i.textContent?.trim())).toEqual(['B']);
});

test('ICON-A04-F04/F05/F06 reveal, anchor and adornment reflect for CSS', async () => {
  const el = button('X', { reveal: 'hover', anchor: 'top-end', adornment: '' });
  document.body.append(el);
  await el.updateComplete;
  expect(el.getAttribute('reveal')).toBe('hover');
  expect(el.getAttribute('anchor')).toBe('top-end');
  expect(el.hasAttribute('adornment')).toBe(true);
});

test('ICON-A04-F07 data-driven items render by id and emit events', async () => {
  const g = new WarIconButtonGroup();
  g.items = [
    { id: 'a', label: 'Alpha', icon: 'star' },
    { id: 'b', label: 'Beta', toggle: true },
  ];
  document.body.append(g);
  await g.updateComplete;
  const seen = vi.fn();
  g.addEventListener('war-item-click', (e) => {
    seen((e as CustomEvent<{ id: string }>).detail.id);
  });
  const rendered = g.shadowRoot!.querySelectorAll<WarIconButton>('.item');
  expect(rendered).toHaveLength(2);
  await rendered[0]!.updateComplete;
  inner(rendered[0]!).click();
  expect(seen).toHaveBeenCalledWith('a');
  g.items = [{ id: 'b', label: 'Beta', toggle: true }];
  await g.updateComplete;
  expect(g.shadowRoot!.querySelectorAll('.item')).toHaveLength(1);
});

test('ICON-A04-F08 persist-key remembers the toggle state', async () => {
  const a = button('Pin', { toggle: '', 'persist-key': 'pin' });
  document.body.append(a);
  await a.updateComplete;
  clickIconButton(a);
  expect(localStorage.getItem('war-icon-button:pin')).toBe('true');
  a.remove();
  const b = button('Pin', { toggle: '', 'persist-key': 'pin' });
  document.body.append(b);
  await b.updateComplete;
  expect(b.active).toBe(true);
});

test('ICON-A04-F09 responsive rules are data and apply by media query', async () => {
  expect(parseResponsive('480:sm, 320:hidden, bad, 5:zz')).toEqual([
    { max: 480, value: 'sm' },
    { max: 320, value: 'hidden' },
  ]);
  const listeners: (() => void)[] = [];
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('480'),
    addEventListener: (_: string, fn: () => void) => listeners.push(fn),
    removeEventListener: () => undefined,
  }));
  const el = button('R', { responsive: '480:sm,320:hidden' });
  document.body.append(el);
  await el.updateComplete;
  expect(el.getAttribute('data-responsive-size')).toBe('sm');
  expect(el.hasAttribute('data-responsive-hidden')).toBe(false);
});

test('ICON-A04-F10/F11 events fire in order and use hook carries plain data; API is safe before mount', async () => {
  const el = button('Like', { toggle: '', icon: 'heart' });
  el.focus();
  el.click();
  const order: string[] = [];
  let use: Record<string, unknown> = {};
  for (const n of ['click', 'toggle', 'use'])
    el.addEventListener(`war-icon-button-${n}`, (e) => {
      order.push(n);
      if (n === 'use') use = (e as CustomEvent<Record<string, unknown>>).detail;
    });
  document.body.append(el);
  await el.updateComplete;
  expect(el.active).toBe(true);
  order.length = 0;
  el.click();
  expect(order).toEqual(['click', 'toggle', 'use']);
  expect(use).toMatchObject({
    kind: 'toggle',
    label: 'Like',
    icon: 'heart',
    active: false,
  });
  expect(JSON.parse(JSON.stringify(use)) as unknown).toEqual(use);
});

test('ICON-A04-F12 testing helpers click, toggle and describe', async () => {
  const el = button('Mute', { toggle: '' });
  document.body.append(el);
  await el.updateComplete;
  expect(toggleIconButton(el)).toBe(true);
  expectIconButton(el, { active: true, pressed: true, disabled: false });
  expect(() => expectIconButton(el, { active: false })).toThrow(/active/);
  expect(getIconButtonState(el).label).toBe('Mute');
  expect(describeIconButton(el)).toContain('Mute');
});
