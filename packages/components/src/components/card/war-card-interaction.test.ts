import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

async function add(
  attrs: Record<string, string> = {},
  inner = 'Body text',
  parent: HTMLElement = document.body,
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
  parent.append(el);
  await el.updateComplete;
  return el;
}
async function group(
  count: number,
  attrs: Record<string, string> = {},
): Promise<WarCard[]> {
  const host = document.createElement('div');
  document.body.append(host);
  const cards: WarCard[] = [];
  for (let i = 0; i < count; i++)
    cards.push(await add({ heading: `Card ${i}`, ...attrs }, 'text', host));
  return cards;
}
const base = (el: WarCard): HTMLElement =>
  el.shadowRoot!.querySelector('[part~="base"]')!;
const part = (el: WarCard, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector(`[part~="${name}"]`);
const css = (): string =>
  (WarCard.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const key = (
  el: Element,
  k: string,
  init: KeyboardEventInit = {},
): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  el.dispatchEvent(event);
  return event;
};
const click = (el: Element, init: MouseEventInit = {}): MouseEvent => {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  el.dispatchEvent(event);
  return event;
};
const pointer = (
  el: Element,
  type: string,
  init: MouseEventInit & { pointerType?: string } = {},
): void => {
  const { pointerType = 'touch', ...rest } = init;
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    ...rest,
  });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  el.dispatchEvent(event);
};
const record = (
  el: Element,
  type: string,
): CustomEvent<Record<string, unknown>>[] => {
  const seen: CustomEvent<Record<string, unknown>>[] = [];
  el.addEventListener(type, (event) =>
    seen.push(event as CustomEvent<Record<string, unknown>>),
  );
  return seen;
};
const spyNavigate = (el: WarCard) => {
  const navigate = vi.fn();
  Object.assign(el, { navigate });
  return navigate;
};
const rect = (el: Element): void => {
  (el as HTMLElement).getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
};
const drag = (
  el: Element,
  type: string,
  init: MouseEventInit = {},
): MouseEvent => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  Object.defineProperty(event, 'dataTransfer', {
    value: { setData() {}, effectAllowed: '', dropEffect: '' },
  });
  el.dispatchEvent(event);
  return event;
};

// F01
test('CARD-A03-F01: clickable cards are focusable and show a focus indicator', async () => {
  const el = await add({ interactive: '' });
  expect(el.getAttribute('tabindex')).toBe('0');
  expect(css()).toContain(':host(:focus-visible)');
  const plain = await add();
  expect(plain.hasAttribute('tabindex')).toBe(false);
  const link = await add({ href: '/p/1' });
  expect(link.getAttribute('tabindex')).toBe('0');
});
test('CARD-A03-F01: click and Enter/Space both activate the card', async () => {
  const el = await add({ interactive: '' });
  const seen = record(el, 'war-activate');
  click(el);
  key(el, 'Enter');
  key(el, ' ');
  expect(seen.map((event) => event.detail.source)).toEqual([
    'pointer',
    'keyboard',
    'keyboard',
  ]);
});
test('CARD-A03-F01: when href is supplied the card behaves like a link', async () => {
  const el = await add({ href: '/p/1', heading: 'Product' });
  const navigate = spyNavigate(el);
  expect(base(el).getAttribute('role')).toBe('link');
  click(el);
  expect(navigate).toHaveBeenLastCalledWith('/p/1', false);
  key(el, 'Enter');
  expect(navigate).toHaveBeenCalledTimes(2);
  key(el, ' ');
  expect(navigate).toHaveBeenCalledTimes(2);
  click(el, { ctrlKey: true });
  expect(navigate).toHaveBeenLastCalledWith('/p/1', true);
  el.dispatchEvent(
    new MouseEvent('auxclick', { button: 1, bubbles: true, composed: true }),
  );
  expect(navigate).toHaveBeenCalledTimes(4);
  const bad = await add({ href: 'javascript:alert(1)' });
  const badNavigate = spyNavigate(bad);
  click(bad);
  expect(badNavigate).not.toHaveBeenCalled();
  expect(base(bad).hasAttribute('role')).toBe(false);
});
test('CARD-A03-F01: a plain clickable card is a named button and ignores clicks on nested controls', async () => {
  const el = await add(
    { interactive: '', heading: 'Plan' },
    '<a href="#x" id="a">more</a>',
  );
  expect(base(el).getAttribute('role')).toBe('button');
  expect(base(el).getAttribute('aria-labelledby')).toContain('title');
  const seen = record(el, 'war-activate');
  click(el.querySelector('#a')!);
  expect(seen).toHaveLength(0);
  const withActions = await add(
    { interactive: '' },
    '<button slot="actions">Buy</button>',
  );
  expect(base(withActions).hasAttribute('role')).toBe(false);
});
test('CARD-A03-F01: activation is cancelable and ignored when disabled', async () => {
  const el = await add({ href: '/x' });
  const navigate = spyNavigate(el);
  el.addEventListener('war-activate', (event) => event.preventDefault());
  click(el);
  expect(navigate).not.toHaveBeenCalled();
  const off = await add({ interactive: '', disabled: '' });
  const seen = record(off, 'war-activate');
  click(off);
  expect(seen).toHaveLength(0);
});

// F02
test('CARD-A03-F02: only one card in a named group can be selected', async () => {
  const [a, b, c] = await group(3, { selectable: '', name: 'plan' });
  a!.selected = true;
  b!.selected = true;
  await Promise.all([a!, b!, c!].map((card) => card.updateComplete));
  expect([a, b, c].map((card) => card!.selected)).toEqual([false, true, false]);
});
test('CARD-A03-F02: selecting a new card deselects the previous one', async () => {
  const [a, b] = await group(2, { selectable: '', name: 'plan' });
  const seenA = record(a!, 'war-select-change');
  click(a!);
  click(b!);
  await b!.updateComplete;
  expect(a!.selected).toBe(false);
  expect(b!.selected).toBe(true);
  expect(seenA.map((event) => event.detail)).toEqual([
    { selected: true, name: 'plan' },
    { selected: false, name: 'plan' },
  ]);
  click(b!);
  expect(b!.selected).toBe(true);
});
test('CARD-A03-F02: selection can be controlled externally', async () => {
  const [a] = await group(2, { selectable: '', name: 'plan' });
  a!.addEventListener('war-select-change', (event) => event.preventDefault());
  click(a!);
  await a!.updateComplete;
  expect(a!.selected).toBe(false);
  a!.selected = true;
  await a!.updateComplete;
  expect(a!.hasAttribute('selected')).toBe(true);
});
test('CARD-A03-F02: disabled and empty-group edge cases', async () => {
  const [a, b] = await group(2, { selectable: '', name: 'plan' });
  b!.disabled = true;
  await b!.updateComplete;
  click(b!);
  expect(b!.selected).toBe(false);
  expect(a!.selected).toBe(false);
  const solo = await add({ selectable: '', name: 'none' });
  click(solo);
  expect(solo.selected).toBe(true);
});
test('CARD-A03-F02: grouped cards are radios with aria-checked, standalone ones are not options', async () => {
  const [a, b] = await group(2, { selectable: '', name: 'plan' });
  a!.selected = true;
  await a!.updateComplete;
  expect(base(a!).getAttribute('role')).toBe('radio');
  expect(base(a!).getAttribute('aria-checked')).toBe('true');
  expect(base(b!).getAttribute('aria-checked')).toBe('false');
  const alone = await add({ selectable: '' });
  expect(base(alone).getAttribute('role')).not.toBe('option');
  expect(base(alone).hasAttribute('aria-selected')).toBe(false);
});

// F03
test('CARD-A03-F03: each card can be selected or deselected independently', async () => {
  const [a, b, c] = await group(3, { selectable: '' });
  click(a!);
  click(c!);
  expect([a, b, c].map((card) => card!.selected)).toEqual([true, false, true]);
  click(a!);
  expect(a!.selected).toBe(false);
  expect(c!.selected).toBe(true);
});
test('CARD-A03-F03: selection change fires an event with the new state and can be canceled', async () => {
  const [a] = await group(1, { selectable: '' });
  const seen = record(a!, 'war-select-change');
  key(a!, ' ');
  expect(seen[0]!.detail).toEqual({ selected: true, name: '' });
  expect(seen[0]!.bubbles).toBe(true);
  a!.addEventListener('war-select-change', (event) => event.preventDefault());
  click(a!);
  expect(a!.selected).toBe(true);
});
test('CARD-A03-F03: selected cards show the selected treatment', async () => {
  const [a] = await group(1, { selectable: '' });
  click(a!);
  await a!.updateComplete;
  expect(base(a!).hasAttribute('data-selected')).toBe(true);
  expect(css()).toContain('article[data-selected]::after');
});
test('CARD-A03-F03: each card exposes aria-pressed and the selected count is announced', async () => {
  const [a, b] = await group(3, { selectable: '' });
  expect(base(a!).getAttribute('role')).toBe('button');
  expect(base(a!).getAttribute('aria-pressed')).toBe('false');
  click(a!);
  click(b!);
  await b!.updateComplete;
  expect(base(a!).getAttribute('aria-pressed')).toBe('true');
  expect(b!.shadowRoot!.querySelector('.sr-only')!.textContent).toBe(
    '2 of 3 selected',
  );
});
test('CARD-A03-F03: read-only cards cannot change selection', async () => {
  const [a] = await group(1, { selectable: '', 'read-only': '' });
  click(a!);
  expect(a!.selected).toBe(false);
});

// F04
test('CARD-A03-F04: arrow keys move focus according to the group orientation', async () => {
  const [a, b, c] = await group(3, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
  key(b!, 'ArrowDown');
  expect(document.activeElement).toBe(c);
  key(c!, 'ArrowRight');
  expect(document.activeElement).toBe(a);
  key(a!, 'ArrowLeft');
  expect(document.activeElement).toBe(c);
  for (const card of [a!, b!, c!]) card.orientation = 'vertical';
  await c!.updateComplete;
  key(c!, 'ArrowRight');
  expect(document.activeElement).toBe(c);
  key(c!, 'ArrowUp');
  expect(document.activeElement).toBe(b);
});
test('CARD-A03-F04: only one card of the group is in the tab order', async () => {
  const [a, b, c] = await group(3, { interactive: '', 'roving-tabindex': '' });
  const tabs = (): (string | null)[] =>
    [a!, b!, c!].map((card) => card.getAttribute('tabindex'));
  expect(tabs()).toEqual(['0', '-1', '-1']);
  b!.focus();
  expect(tabs()).toEqual(['-1', '0', '-1']);
  for (const card of [a!, b!, c!]) card.rovingTabindex = false;
  await c!.updateComplete;
  await a!.updateComplete;
  expect(tabs()).toEqual(['0', '0', '0']);
});
test('CARD-A03-F04: Home and End move to the first and last card, skipping disabled ones', async () => {
  const [a, b, c, d] = await group(4, {
    interactive: '',
    'roving-tabindex': '',
  });
  d!.disabled = true;
  await d!.updateComplete;
  b!.focus();
  key(b!, 'End');
  expect(document.activeElement).toBe(c);
  key(c!, 'Home');
  expect(document.activeElement).toBe(a);
  expect(d!.hasAttribute('tabindex')).toBe(false);
});
test('CARD-A03-F04: single card groups and RTL are handled', async () => {
  const [solo] = await group(1, { interactive: '', 'roving-tabindex': '' });
  solo!.focus();
  expect(key(solo!, 'ArrowRight').defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(solo);
  const [a, b] = await group(2, { interactive: '', 'roving-tabindex': '' });
  Object.defineProperty(a!, 'direction', { value: 'rtl' });
  a!.focus();
  key(a!, 'ArrowLeft');
  expect(document.activeElement).toBe(b);
});
test('CARD-A03-F04: arrows in a named radio group select the card that receives focus', async () => {
  const [a, b] = await group(2, {
    selectable: '',
    name: 'plan',
    'roving-tabindex': '',
  });
  a!.focus();
  key(a!, 'ArrowRight');
  expect(b!.selected).toBe(true);
  await a!.updateComplete;
  expect(a!.selected).toBe(false);
});

// F05
test('CARD-A03-F05: expandable cards show a control that toggles the expanded state', async () => {
  const el = await add({ collapsible: '', heading: 'FAQ' }, 'Answer');
  const toggle = part(el, 'toggle') as HTMLButtonElement;
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(toggle.getAttribute('aria-label')).toBe('Toggle FAQ');
  toggle.click();
  await el.updateComplete;
  expect(el.expanded).toBe(true);
  expect(part(el, 'toggle')!.getAttribute('aria-expanded')).toBe('true');
});
test('CARD-A03-F05: the expanded property drives the open state and collapsed content leaves the accessibility tree', async () => {
  const el = await add({ collapsible: '', heading: 'FAQ' }, 'Answer');
  expect(part(el, 'body')!.hasAttribute('hidden')).toBe(true);
  el.expanded = true;
  await el.updateComplete;
  expect(part(el, 'body')!.hasAttribute('hidden')).toBe(false);
  expect(part(el, 'toggle')!.getAttribute('aria-controls')).toBe(
    part(el, 'body')!.id,
  );
});
test('CARD-A03-F05: the change event supplies the new expanded value', async () => {
  const el = await add({ collapsible: '', heading: 'FAQ' }, 'Answer');
  const seen = record(el, 'war-expand-change');
  (part(el, 'toggle') as HTMLElement).click();
  await el.updateComplete;
  (part(el, 'toggle') as HTMLElement).click();
  expect(seen.map((event) => event.detail)).toEqual([
    { expanded: true },
    { expanded: false },
  ]);
});
test('CARD-A03-F05: cards sharing a name behave as an accordion and the toggle does not select', async () => {
  const [a, b] = await group(2, { collapsible: '', name: 'faq' });
  a!.expanded = true;
  await a!.updateComplete;
  const seen = record(a!, 'war-expand-change');
  b!.expanded = true;
  await b!.updateComplete;
  await a!.updateComplete;
  expect(a!.expanded).toBe(false);
  expect(seen[0]!.detail).toEqual({ expanded: false });
  const both = await add({ collapsible: '', selectable: '', heading: 'Both' });
  (part(both, 'toggle') as HTMLElement).click();
  expect(both.selected).toBe(false);
  expect(both.expanded).toBe(true);
});

// F06
test('CARD-A03-F06: cards can be picked up and moved with pointer or keyboard', async () => {
  const [a, b, c] = await group(3, { reorderable: '' });
  expect(a!.getAttribute('draggable')).toBe('true');
  key(a!, 'ArrowDown', { altKey: true });
  expect([...a!.parentElement!.children]).toEqual([b, a, c]);
  expect(document.activeElement).toBe(a);
  rect(a!);
  drag(c!, 'dragstart');
  drag(a!, 'dragover', { clientY: 10 });
  drag(a!, 'drop', { clientY: 10 });
  expect([...a!.parentElement!.children]).toEqual([b, c, a]);
});
test('CARD-A03-F06: the drop target shows a clear visual indicator', async () => {
  const [a, b] = await group(2, { reorderable: '' });
  rect(b!);
  drag(a!, 'dragstart');
  expect(a!.hasAttribute('data-dragging')).toBe(true);
  drag(b!, 'dragover', { clientY: 80 });
  await b!.updateComplete;
  expect(part(b!, 'drop-indicator')!.getAttribute('data-edge')).toBe('after');
  drag(b!, 'dragover', { clientY: 10 });
  await b!.updateComplete;
  expect(part(b!, 'drop-indicator')!.getAttribute('data-edge')).toBe('before');
  drag(a!, 'dragend');
  await b!.updateComplete;
  expect(part(b!, 'drop-indicator')).toBeNull();
  expect(a!.hasAttribute('data-dragging')).toBe(false);
});
test('CARD-A03-F06: the drop event supplies the source and target indices and can be canceled', async () => {
  const [a, b, c] = await group(3, { reorderable: '' });
  const starts = record(a!, 'war-drag-start');
  const drops = record(a!, 'war-drop');
  rect(c!);
  drag(a!, 'dragstart');
  drag(c!, 'dragover', { clientY: 90 });
  drag(c!, 'drop', { clientY: 90 });
  expect(starts[0]!.detail).toEqual({ index: 0 });
  expect(drops[0]!.detail).toEqual({ from: 0, to: 2, source: 'pointer' });
  expect([...a!.parentElement!.children]).toEqual([b, c, a]);
  a!.addEventListener('war-drop', (event) => event.preventDefault());
  key(a!, 'ArrowUp', { altKey: true });
  expect([...a!.parentElement!.children]).toEqual([b, c, a]);
});
test('CARD-A03-F06: first and last cards cannot move past the ends and moves are announced', async () => {
  const [a, b] = await group(2, { reorderable: '' });
  const drops = record(a!, 'war-drop');
  key(a!, 'ArrowUp', { altKey: true });
  expect(drops).toHaveLength(0);
  key(a!, 'ArrowDown', { altKey: true });
  await a!.updateComplete;
  expect([...a!.parentElement!.children]).toEqual([b, a]);
  expect(a!.shadowRoot!.querySelector('.sr-only')!.textContent).toBe(
    'Moved Card 0 to position 2 of 2',
  );
  expect(base(a!).getAttribute('aria-grabbed')).toBe('false');
  expect(base(a!).getAttribute('aria-keyshortcuts')).toContain('Alt+ArrowUp');
});
test('CARD-A03-F06: disabled and read-only cards cannot be dragged', async () => {
  const [a] = await group(2, { reorderable: '', disabled: '' });
  expect(a!.hasAttribute('draggable')).toBe(false);
  expect(drag(a!, 'dragstart').defaultPrevented).toBe(true);
  key(a!, 'ArrowDown', { altKey: true });
  expect(a!.parentElement!.firstElementChild).toBe(a);
});

// F07
test('CARD-A03-F07: long-press duration is configurable', async () => {
  vi.useFakeTimers();
  const el = await add({ 'long-press-delay': '800' });
  const seen = record(el, 'war-long-press');
  pointer(el, 'pointerdown', { clientX: 5, clientY: 6 });
  vi.advanceTimersByTime(799);
  expect(seen).toHaveLength(0);
  vi.advanceTimersByTime(1);
  expect(seen[0]!.detail).toEqual({ x: 5, y: 6 });
  el.longPressDelay = 0;
  pointer(el, 'pointerdown');
  vi.advanceTimersByTime(2000);
  expect(seen).toHaveLength(1);
});
test('CARD-A03-F07: context actions can be supplied as data or as a slot and are reachable from the keyboard', async () => {
  const el = await add({ interactive: '', heading: 'Photo' });
  el.contextActions = [
    { id: 'share', label: 'Share' },
    { id: 'delete', label: 'Delete', disabled: true },
  ];
  await el.updateComplete;
  const chosen = record(el, 'war-context-action');
  const opened = record(el, 'war-context-menu-change');
  expect(key(el, 'ContextMenu').defaultPrevented).toBe(true);
  await el.updateComplete;
  const menu = part(el, 'context-menu')!;
  expect(menu.getAttribute('role')).toBe('menu');
  expect(menu.querySelectorAll('[role="menuitem"]')).toHaveLength(2);
  expect(base(el).getAttribute('aria-haspopup')).toBe('menu');
  (part(el, 'context-item') as HTMLElement).click();
  await el.updateComplete;
  expect(chosen[0]!.detail).toEqual({ id: 'share' });
  expect(part(el, 'context-menu')).toBeNull();
  expect(opened.map((event) => event.detail.open)).toEqual([true, false]);
  const slotted = await add({}, '<button slot="context-menu">Archive</button>');
  const menuEvent = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  slotted.dispatchEvent(menuEvent);
  await slotted.updateComplete;
  expect(menuEvent.defaultPrevented).toBe(true);
  expect(part(slotted, 'context-menu')!.querySelector('slot')).not.toBeNull();
});
test('CARD-A03-F07: the gesture does not interfere with normal clicks, and movement or release cancels it', async () => {
  vi.useFakeTimers();
  const el = await add({ interactive: '' });
  el.contextActions = [{ id: 'a', label: 'A' }];
  await el.updateComplete;
  const longs = record(el, 'war-long-press');
  const activations = record(el, 'war-activate');
  pointer(el, 'pointerdown', { clientX: 0, clientY: 0 });
  pointer(el, 'pointermove', { clientX: 30, clientY: 0 });
  vi.advanceTimersByTime(600);
  expect(longs).toHaveLength(0);
  pointer(el, 'pointerdown');
  pointer(el, 'pointerup');
  vi.advanceTimersByTime(600);
  click(el);
  expect(longs).toHaveLength(0);
  expect(activations).toHaveLength(1);
  pointer(el, 'pointerdown');
  vi.advanceTimersByTime(600);
  expect(longs).toHaveLength(1);
  click(el);
  expect(activations).toHaveLength(1);
  pointer(el, 'pointerdown', { pointerType: 'mouse' });
  vi.advanceTimersByTime(600);
  expect(longs).toHaveLength(1);
});
test('CARD-A03-F07: Escape closes the menu and returns focus to the card, arrows move between items', async () => {
  const el = await add({ interactive: '' });
  el.contextActions = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ];
  await el.updateComplete;
  el.focus();
  key(el, 'F10', { shiftKey: true });
  await el.updateComplete;
  await el.updateComplete;
  const items = [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="menuitem"]'),
  ];
  expect(el.shadowRoot!.activeElement).toBe(items[0]);
  const menu = part(el, 'context-menu')!;
  items[0]!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.shadowRoot!.activeElement).toBe(items[1]);
  items[1]!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  await el.updateComplete;
  expect(menu.isConnected).toBe(false);
  expect(document.activeElement).toBe(el);
});

// F08
test('CARD-A03-F08: favourite state is visually distinct', async () => {
  const el = await add({ favouritable: '', heading: 'Shoe' });
  const button = part(el, 'favourite')!;
  expect(button.hasAttribute('data-on')).toBe(false);
  expect(button.textContent.trim()).toBe('☆');
  el.favourited = true;
  await el.updateComplete;
  expect(part(el, 'favourite')!.hasAttribute('data-on')).toBe(true);
  expect(part(el, 'favourite')!.textContent.trim()).toBe('★');
  expect(css()).toContain("[part~='favourite'][data-on]");
});
test('CARD-A03-F08: toggling fires a change event with the new value and does not activate the card', async () => {
  const el = await add({ favouritable: '', interactive: '' });
  const seen = record(el, 'war-favourite-change');
  const activations = record(el, 'war-activate');
  (part(el, 'favourite') as HTMLElement).click();
  await el.updateComplete;
  (part(el, 'favourite') as HTMLElement).click();
  expect(seen.map((event) => event.detail)).toEqual([
    { favourited: true },
    { favourited: false },
  ]);
  expect(activations).toHaveLength(0);
});
test('CARD-A03-F08: the state can be controlled externally', async () => {
  const el = await add({ favouritable: '' });
  el.addEventListener('war-favourite-change', (event) =>
    event.preventDefault(),
  );
  (part(el, 'favourite') as HTMLElement).click();
  expect(el.favourited).toBe(false);
  el.favourited = true;
  await el.updateComplete;
  expect(el.hasAttribute('favourited')).toBe(true);
});
test('CARD-A03-F08: the control name reflects the current state, and disabled cards disable it', async () => {
  const el = await add({ favouritable: '' });
  expect(part(el, 'favourite')!.getAttribute('aria-label')).toBe(
    'Add to favourites',
  );
  el.favourited = true;
  await el.updateComplete;
  expect(part(el, 'favourite')!.getAttribute('aria-label')).toBe(
    'Remove from favourites',
  );
  el.disabled = true;
  await el.updateComplete;
  expect((part(el, 'favourite') as HTMLButtonElement).disabled).toBe(true);
});

// F09
test('CARD-A03-F09: pending shows an indicator and disables activation', async () => {
  const el = await add({ interactive: '', pending: '' });
  expect(part(el, 'spinner')).not.toBeNull();
  const seen = record(el, 'war-activate');
  click(el);
  key(el, 'Enter');
  expect(seen).toHaveLength(0);
  const loading = await add({ interactive: '', loading: '' });
  const seen2 = record(loading, 'war-activate');
  click(loading);
  expect(seen2).toHaveLength(0);
});
test('CARD-A03-F09: pending can be controlled externally and is exposed via aria-busy', async () => {
  const el = await add({ interactive: '' });
  expect(base(el).getAttribute('aria-busy')).toBe('false');
  el.pending = true;
  await el.updateComplete;
  expect(base(el).getAttribute('aria-busy')).toBe('true');
  expect(el.shadowRoot!.querySelector('.sr-only')!.textContent).toBe('Loading');
  el.pending = false;
  await el.updateComplete;
  expect(base(el).getAttribute('aria-busy')).toBe('false');
  expect(part(el, 'spinner')).toBeNull();
});
test('CARD-A03-F09: runPending clears the state when the operation completes or fails', async () => {
  const el = await add({ interactive: '' });
  const done = el.runPending(() => Promise.resolve(7));
  expect(el.pending).toBe(true);
  await expect(done).resolves.toBe(7);
  expect(el.pending).toBe(false);
  await expect(
    el.runPending(() => Promise.reject(new Error('network'))),
  ).rejects.toThrow('network');
  expect(el.pending).toBe(false);
});
test('CARD-A03-F09: a pending selectable card ignores selection and focus movement still works', async () => {
  const [a, b] = await group(2, { selectable: '', 'roving-tabindex': '' });
  a!.pending = true;
  await a!.updateComplete;
  click(a!);
  expect(a!.selected).toBe(false);
  a!.focus();
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
});

// F10
test('CARD-A03-F10: single activation fires the primary event', async () => {
  const el = await add({ interactive: '', 'double-activate-delay': '300' });
  const single = record(el, 'war-activate');
  const double = record(el, 'war-double-activate');
  click(el);
  expect(single).toHaveLength(1);
  expect(double).toHaveLength(0);
});
test('CARD-A03-F10: double activation fires a distinct event and suppresses the second single event', async () => {
  vi.useFakeTimers();
  const el = await add({ interactive: '', 'double-activate-delay': '300' });
  const single = record(el, 'war-activate');
  const double = record(el, 'war-double-activate');
  click(el);
  vi.advanceTimersByTime(200);
  click(el);
  expect(single).toHaveLength(1);
  expect(double).toHaveLength(1);
  expect(double[0]!.detail).toEqual({ source: 'pointer' });
  click(el);
  expect(single).toHaveLength(2);
});
test('CARD-A03-F10: the timing threshold is configurable and slow double clicks are two single activations', async () => {
  vi.useFakeTimers();
  const el = await add({ interactive: '', 'double-activate-delay': '300' });
  const single = record(el, 'war-activate');
  const double = record(el, 'war-double-activate');
  click(el);
  vi.advanceTimersByTime(400);
  click(el);
  expect(single).toHaveLength(2);
  expect(double).toHaveLength(0);
  el.doubleActivateDelay = 0;
  click(el);
  click(el);
  expect(double).toHaveLength(0);
});
test('CARD-A03-F10: keyboard users trigger the secondary action with Shift+Enter', async () => {
  const el = await add({ interactive: '' });
  const single = record(el, 'war-activate');
  const double = record(el, 'war-double-activate');
  key(el, 'Enter', { shiftKey: true });
  expect(double[0]!.detail).toEqual({ source: 'keyboard' });
  expect(single).toHaveLength(0);
});

// F11
test('CARD-A03-F11: the focus ring is visible on keyboard focus', () => {
  expect(css()).toMatch(
    /:host\(:focus-visible\),\s*:host\(\[focus-ring='always'\]:focus\)\s*\{\s*outline: var\(--war-card-focus-ring-width, 2px\) solid/,
  );
});
test('CARD-A03-F11: the ring is not shown on pointer focus when focus-visible is supported', async () => {
  const text = css();
  const plain = text.indexOf(':host(:focus) {');
  expect(plain).toBeGreaterThan(
    text.indexOf('@supports not selector(:focus-visible)'),
  );
  const el = await add({ interactive: '' });
  expect(el.focusRing).toBe('auto');
  el.setAttribute('focus-ring', 'always');
  await el.updateComplete;
  expect(el.focusRing).toBe('always');
});
test('CARD-A03-F11: ring style is controlled by design tokens', () => {
  const text = css();
  for (const token of ['color', 'width', 'offset'])
    expect(text).toContain(`--war-card-focus-ring-${token}`);
  expect(text).toContain('var(--war-color-focus-ring)');
});
test('CARD-A03-F11: programmatic focus works and nested controls keep their own ring', async () => {
  const el = await add({ interactive: '' }, '<button id="b">x</button>');
  el.focus();
  expect(document.activeElement).toBe(el);
  const inner = el.querySelector<HTMLElement>('#b')!;
  inner.focus();
  expect(document.activeElement).toBe(inner);
  expect(css()).toContain(':focus-visible');
});

// F12
test('CARD-A03-F12: pointer and keyboard activation are ignored when disabled', async () => {
  const el = await add(
    { href: '/x', selectable: '', disabled: '' },
    '<a href="#n" id="n">link</a>',
  );
  const navigate = spyNavigate(el);
  const seen = record(el, 'war-activate');
  click(el);
  key(el, 'Enter');
  key(el, ' ');
  const nested = click(el.querySelector('#n')!);
  expect(seen).toHaveLength(0);
  expect(navigate).not.toHaveBeenCalled();
  expect(nested.defaultPrevented).toBe(true);
  expect(el.selected).toBe(false);
});
test('CARD-A03-F12: text content remains selectable', async () => {
  const el = await add({ disabled: '' }, 'Expired offer');
  const text = css();
  const start = text.indexOf(':host([disabled]) {');
  const block = text.slice(start, text.indexOf('}', start));
  expect(block).toContain('user-select: text');
  expect(block).not.toContain('pointer-events');
  expect(part(el, 'base')!.querySelector('slot')).not.toBeNull();
});
test('CARD-A03-F12: the disabled state is indicated and exposed to assistive technology', async () => {
  const el = await add({ interactive: '', disabled: '' });
  expect(base(el).getAttribute('aria-disabled')).toBe('true');
  expect(css()).toContain(':host([disabled]) article');
  expect(el.hasAttribute('tabindex')).toBe(false);
});
test('CARD-A03-F12: disabling a focused or selected card removes focus and keeps the selection', async () => {
  const el = await add({ selectable: '', selected: '' });
  el.focus();
  expect(document.activeElement).toBe(el);
  const blur = vi.spyOn(el, 'blur');
  el.disabled = true;
  await el.updateComplete;
  expect(blur).toHaveBeenCalled();
  expect(el.hasAttribute('tabindex')).toBe(false);
  expect(el.selected).toBe(true);
  click(el);
  expect(el.selected).toBe(true);
  const expandable = await add({ collapsible: '', disabled: '', heading: 'x' });
  (part(expandable, 'toggle') as HTMLElement).click();
  expect(expandable.expanded).toBe(false);
});
