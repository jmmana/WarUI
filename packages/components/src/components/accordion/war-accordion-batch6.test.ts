import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
import type { WarAccordionEventMap } from './accordion-events.js';
import './war-accordion.js';
import { WarTheme } from './accordion-theme.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarAccordion } from './war-accordion.js';

afterEach(() => {
  setDevMode(false);
  for (const name of WarTheme.names()) WarTheme.unregister(name);
});

it('ACCO-A08-F21 exports DTCG and CSS, overridden-only', () => {
  WarTheme.register('brandx', {
    extends: 'light',
    tokens: { '--war-color-surface': 'oklch(0.3 0.1 250)' },
  });
  const dtcg = JSON.parse(WarTheme.export('brandx', 'dtcg')) as Record<
    string,
    { $value: string; $type: string }
  >;
  expect(dtcg['war-color-surface']).toEqual({
    $value: 'oklch(0.3 0.1 250)',
    $type: 'color',
  });
  const css = WarTheme.export('brandx', 'css');
  expect(css).toContain('--war-color-surface: oklch(0.3 0.1 250);');
  const diff = JSON.parse(
    WarTheme.export('brandx', 'dtcg', { overriddenOnly: true }),
  ) as Record<string, unknown>;
  expect(Object.keys(diff)).toEqual(['war-color-surface']);
});

async function settle(el: WarAccordion): Promise<void> {
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  await el.updateComplete;
}
async function mountGrouped(
  extra: Partial<WarAccordion> = {},
): Promise<WarAccordion> {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.items = [
    { value: 'a', header: 'Profile', group: 'account' },
    { value: 'b', header: 'Email', group: 'notifications' },
    { value: 'c', header: 'Password', group: 'account' },
    { value: 'd', header: 'Misc' },
  ];
  Object.assign(el, extra);
  document.body.append(el);
  await settle(el);
  return el;
}
const sectionOf = (el: WarAccordion) =>
  [...el.shadowRoot!.querySelectorAll('.section')].map((n) =>
    n.textContent.trim(),
  );

it('ACCO-A09-F09 groups items into sections with Other, collapse and event', async () => {
  const el = await mountGrouped({
    groups: [
      { id: 'account', label: 'Account' },
      { id: 'notifications', label: 'Notifications' },
    ],
    sectionCollapsible: true,
    showSectionCounts: true,
  });
  expect(sectionOf(el)).toEqual([
    'Account (2)',
    'Notifications (1)',
    'Other (1)',
  ]);
  const heading = el.shadowRoot!.querySelector('.section')!;
  expect(heading.getAttribute('aria-level')).toBe('3');
  const seen: unknown[] = [];
  el.addEventListener('war-section-toggle', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.toggleSection('notifications');
  await settle(el);
  expect(seen).toMatchObject([{ id: 'notifications', collapsed: true }]);
  const email = el.getItems().find((i) => i.value === 'b')!;
  expect(email.hasAttribute('data-section-collapsed')).toBe(true);
  el.groupOrder = 'alphabetical';
  el.groups = [];
  el.groupBy = (entry) => entry.group as string;
  await settle(el);
  expect(sectionOf(el)[0]).toContain('account');
  el.groupBy = undefined;
  await settle(el);
  expect(sectionOf(el)).toEqual([]);
});

it('ACCO-A09-F10 hides empty sections, opens matching collapsed ones and counts', async () => {
  const el = await mountGrouped({
    groups: [{ id: 'account' }, { id: 'notifications' }],
    sectionCollapsible: true,
    collapsedSections: ['notifications'],
    sectionMatchCount: true,
  });
  el.searchQuery = 'email';
  await settle(el);
  await settle(el);
  expect(sectionOf(el)).toEqual(['notifications (1)']);
  const email = el.getItems().find((i) => i.value === 'b')!;
  expect(email.hasAttribute('data-section-collapsed')).toBe(false);
  el.hideEmptySections = false;
  await settle(el);
  expect(sectionOf(el)[0]).toContain('account (0)');
  expect(el.shadowRoot!.querySelector('.section-empty')).not.toBeNull();
  el.searchQuery = '';
  await settle(el);
  await settle(el);
  expect(email.hasAttribute('data-section-collapsed')).toBe(true);
});

function rects(el: WarAccordion): void {
  el.getItems().forEach((item, i) => {
    item.getBoundingClientRect = () =>
      ({ top: i * 40, height: 40, bottom: i * 40 + 40 }) as DOMRect;
  });
}
function pointer(type: string, target: EventTarget, y: number): void {
  const event = new Event(type, { bubbles: true, composed: true });
  Object.assign(event, {
    clientX: 0,
    clientY: y,
    button: 0,
    pointerType: 'mouse',
  });
  target.dispatchEvent(event);
}

it('ACCO-A09-F11 reorders by pointer drag, honours threshold and beforeReorder', async () => {
  const el = await mountGrouped({ reorderable: true });
  rects(el);
  const events: Array<Record<string, unknown>> = [];
  el.addEventListener('war-item-reorder', (e) =>
    events.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  const first = el.getItems()[0]!;
  const heading = first.shadowRoot!.querySelector('.heading')!;
  pointer('pointerdown', heading, 10);
  pointer('pointermove', document, 12);
  pointer('pointerup', document, 12);
  expect(events).toHaveLength(0);
  pointer('pointerdown', heading, 10);
  pointer('pointermove', document, 100);
  expect(first.hasAttribute('data-dragging')).toBe(true);
  pointer('pointerup', document, 100);
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    itemId: 'a',
    fromIndex: 0,
    source: 'pointer',
  });
  await settle(el);
  expect(el.order.indexOf('a')).toBe(events[0]!.toIndex);
  el.addEventListener('war-before-reorder', (e) => e.preventDefault());
  const order = el.order;
  expect(el.reorderItem('a', 0)).toBe(false);
  expect(el.order).toEqual(order);
});

function key(item: HTMLElement, name: string): void {
  item.shadowRoot!.querySelector('.drag-handle')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      composed: true,
    }),
  );
}

it('ACCO-A09-F12 reorders with the keyboard, announces, cancels and moveItem is api', async () => {
  const el = await mountGrouped({ reorderable: true, keyboardReorder: true });
  const live = () =>
    el.shadowRoot!.querySelector('[aria-live]')!.textContent.trim();
  const events: Array<Record<string, unknown>> = [];
  el.addEventListener('war-item-reorder', (e) =>
    events.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  const item = () => el.getItems().find((i) => i.value === 'a')!;
  key(item(), ' ');
  await settle(el);
  expect(item().grabbed).toBe(true);
  expect(live()).toBe('Profile, grabbed, position 1 of 4');
  key(item(), 'ArrowDown');
  key(item(), 'ArrowDown');
  await settle(el);
  expect(live()).toBe('Profile, position 3 of 4');
  key(item(), 'Escape');
  await settle(el);
  expect(el.order[0]).toBe('a');
  expect(events).toHaveLength(0);
  key(item(), 'Enter');
  key(item(), 'End');
  key(item(), 'Enter');
  await settle(el);
  expect(events[0]).toMatchObject({
    itemId: 'a',
    toIndex: 3,
    source: 'keyboard',
  });
  expect(el.moveItem('a', 0)).toBe(true);
  expect(events[1]).toMatchObject({ source: 'api' });
});

it('ACCO-A09-F13 moves items across sections with canDrop, locked items and itemMove', async () => {
  const el = await mountGrouped({
    groups: [{ id: 'account' }, { id: 'notifications' }],
    crossSectionReorder: true,
    reorderable: true,
    keyboardReorder: true,
    lockedItems: ['c'],
    canDrop: (entry, section) =>
      !(section === 'notifications' && entry.value === 'd'),
  });
  const moves: Array<Record<string, unknown>> = [];
  el.addEventListener('war-item-move', (e) =>
    moves.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  expect(el.moveToSection('c', 'notifications')).toBe(false);
  expect(el.moveToSection('d', 'notifications')).toBe(false);
  expect(el.moveToSection('a', 'notifications', 0)).toBe(true);
  expect(moves[0]).toMatchObject({
    itemId: 'a',
    fromSection: 'account',
    toSection: 'notifications',
    fromIndex: 0,
    toIndex: 0,
  });
  await settle(el);
  expect(el.items![0]).toMatchObject({ value: 'a', group: 'notifications' });
  const a = () => el.getItems().find((i) => i.value === 'a')!;
  key(a(), ' ');
  key(a(), 'ArrowUp');
  await settle(el);
  expect(moves[1]).toMatchObject({ itemId: 'a', toSection: 'account' });
  expect(el.shadowRoot!.querySelector('[aria-live]')!.textContent).toContain(
    'account',
  );
});

it('ACCO-A09-F14 pins expanded headers, marks stuck state and emits stickyChange', async () => {
  const el = await mountGrouped({
    stickyHeaders: true,
    stickyOffset: 60,
    defaultExpanded: ['a'],
    expandMode: 'multiple',
  });
  await settle(el);
  const [a, b] = el.getItems();
  expect(a!.hasAttribute('sticky')).toBe(true);
  expect(a!.style.getPropertyValue('--war-accordion-sticky-offset')).toBe(
    '60px',
  );
  let top = -200;
  a!.getBoundingClientRect = () =>
    ({ top, bottom: top + 400, height: 400 }) as DOMRect;
  b!.getBoundingClientRect = () =>
    ({ top: 500, bottom: 540, height: 40 }) as DOMRect;
  const seen: Array<Record<string, unknown>> = [];
  el.addEventListener('war-sticky-change', (e) =>
    seen.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  window.dispatchEvent(new Event('scroll'));
  await new Promise((r) => setTimeout(r, 50));
  expect(a!.hasAttribute('data-stuck')).toBe(true);
  expect(seen).toMatchObject([{ itemId: 'a', stuck: true }]);
  top = 100;
  window.dispatchEvent(new Event('scroll'));
  await new Promise((r) => setTimeout(r, 50));
  expect(a!.hasAttribute('data-stuck')).toBe(false);
  expect(b!.hasAttribute('data-stuck')).toBe(false);
  el.stickyHeaders = false;
  await settle(el);
  expect(a!.hasAttribute('sticky')).toBe(false);
});

it('ACCO-A09-F15 stacks item headers under measured section headings', async () => {
  const el = await mountGrouped({
    groups: [{ id: 'account' }, { id: 'notifications' }],
    stickyHeaders: true,
    stickySections: true,
    stickyOffset: 10,
  });
  expect(el.hasAttribute('sticky-sections')).toBe(true);
  expect(el.shadowRoot!.querySelectorAll('.section-block')).toHaveLength(3);
  const item = el.getItems()[0]!;
  expect(item.style.getPropertyValue('--war-accordion-sticky-offset')).toBe(
    'calc(10px + var(--war-accordion-section-height, 0px))',
  );
  el.shadowRoot!.querySelectorAll<HTMLElement>('.section').forEach((n) => {
    n.getBoundingClientRect = () => ({ height: 32 }) as DOMRect;
  });
  el.stickyOffset = 20;
  await settle(el);
  expect(el.style.getPropertyValue('--war-accordion-section-height')).toBe(
    '32px',
  );
  expect(el.style.scrollPaddingTop).toContain('32px');
  el.stickyStacking = 'replace';
  await settle(el);
  expect(item.style.getPropertyValue('--war-accordion-sticky-offset')).toBe(
    '20px',
  );
});

it('ACCO-A09-F16 scrolls opened items into view honouring offset, mode and scrollToItem', async () => {
  const el = await mountGrouped({
    scrollIntoViewOnOpen: 'ifNeeded',
    scrollBlock: 'start',
    scrollOffset: 64,
    scrollBehavior: 'smooth',
  });
  vi.stubGlobal('innerHeight', 600);
  const spy = vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
  const [a, b] = el.getItems();
  const place = (item: HTMLElement, top: number) => {
    const rect = { top, bottom: top + 60, height: 60 } as DOMRect;
    item.getBoundingClientRect = () => rect;
    item.shadowRoot!.querySelector('.heading')!.getBoundingClientRect = () =>
      rect;
  };
  place(a!, 30);
  el.open('a');
  await new Promise((r) => setTimeout(r, 20));
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy.mock.calls[0]![0]).toMatchObject({ top: -34, behavior: 'smooth' });
  spy.mockClear();
  place(b!, 560);
  el.scrollIntoViewOnOpen = 'never';
  el.scrollToItem('b');
  await new Promise((r) => setTimeout(r, 20));
  expect(spy.mock.calls[0]![0]).toMatchObject({ top: 496 });
  spy.mockClear();
  el.scrollIntoViewOnOpen = 'ifNeeded';
  place(b!, 200);
  el.open('b');
  await new Promise((r) => setTimeout(r, 20));
  expect(spy).not.toHaveBeenCalled();
});

it('ACCO-A09-F17 selects independently of expansion, single/multiple and selectable=false', async () => {
  const el = await mountGrouped({ selectionMode: 'multiple' });
  el.items = [
    ...el.items!.slice(0, 3),
    { value: 'd', header: 'Misc', selectable: false },
  ];
  await settle(el);
  const events: Array<Record<string, unknown>> = [];
  el.addEventListener('war-selection-change', (e) =>
    events.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  const boxes = () =>
    el
      .getItems()
      .map((i) => i.shadowRoot!.querySelector<HTMLInputElement>('.select-box'));
  expect(boxes().map((b) => b === null)).toEqual([false, false, false, true]);
  const first = boxes()[0]!;
  first.checked = true;
  first.dispatchEvent(new Event('change', { bubbles: true }));
  await settle(el);
  expect(events[0]).toMatchObject({
    selectedIds: ['a'],
    added: ['a'],
    removed: [],
  });
  expect(el.getItems()[0]!.expanded).toBe(false);
  el.selectItem('d');
  expect(el.selectedIds).toEqual(['a']);
  el.selectionMode = 'single';
  await settle(el);
  expect(boxes()[0]!.type).toBe('radio');
  el.selectItem('b');
  expect(el.selectedIds).toEqual(['b']);
  el.selectedIds = ['c'];
  await settle(el);
  expect(el.getItems()[2]!.selected).toBe(true);
  el.clearSelection();
  expect(events.at(-1)).toMatchObject({ selectedIds: [], removed: ['c'] });
});

it('ACCO-A09-F18 shows tri-state section checkboxes and selects whole sections', async () => {
  const el = await mountGrouped({
    groups: [{ id: 'account' }, { id: 'notifications' }],
    selectionMode: 'multiple',
    sectionSelection: true,
  });
  el.items = [
    ...el.items!.slice(0, 3),
    { value: 'd', header: 'Misc', selectable: false, group: 'account' },
  ];
  await settle(el);
  const events: Array<Record<string, unknown>> = [];
  el.addEventListener('war-selection-change', (e) =>
    events.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  const box = (id: string) =>
    el.shadowRoot!.querySelector<HTMLInputElement>(
      `[data-section="${id}"] .section-select`,
    )!;
  box('account').checked = true;
  box('account').dispatchEvent(new Event('change'));
  await settle(el);
  expect(events).toHaveLength(1);
  expect(events[0]!.selectedIds).toEqual(['a', 'c']);
  expect(box('account').checked).toBe(true);
  el.deselectItem('a');
  await settle(el);
  expect(box('account').indeterminate).toBe(true);
  expect(box('account').checked).toBe(false);
  box('account').checked = false;
  box('account').dispatchEvent(new Event('change'));
  expect(el.selectedIds).toEqual([]);
  el.selectAll();
  expect(el.selectedIds.sort()).toEqual(['a', 'b', 'c']);
});

it('ACCO-A09-F19 scopes select-all to visible items, reports hidden ones and emits bulk actions', async () => {
  const el = await mountGrouped({
    selectionMode: 'multiple',
    searchable: true,
    searchScope: 'header',
    bulkActions: [{ id: 'archive', label: 'Archive selected' }],
  });
  el.selectItem('d');
  el.searchQuery = 'p';
  await settle(el);
  await settle(el);
  el.selectAll();
  expect(el.selectedIds.sort()).toEqual(['a', 'c', 'd']);
  await settle(el);
  expect(
    el.shadowRoot!.querySelector('.bulk-bar [role=status]')!.textContent.trim(),
  ).toBe('3 selected (1 hidden by filter)');
  const actions: unknown[] = [];
  el.addEventListener('war-bulk-action', (e) =>
    actions.push((e as CustomEvent).detail),
  );
  el.shadowRoot!.querySelector<HTMLButtonElement>('.bulk-bar button')!.click();
  expect(actions[0]).toMatchObject({ actionId: 'archive' });
  expect(el.getSelectedItems()).toHaveLength(3);
  el.keepHiddenSelection = false;
  el.searchQuery = 'pro';
  await settle(el);
  await settle(el);
  expect(el.selectedIds).toEqual(['a']);
});

it('ACCO-A09-F20 expands everything for print and restores state afterwards', async () => {
  const el = await mountGrouped({ searchable: true, searchScope: 'header' });
  el.open('a');
  el.searchQuery = 'pro';
  await settle(el);
  await settle(el);
  const [a, b, c] = el.getItems();
  expect(b!.hidden).toBe(true);
  const seen: string[] = [];
  el.addEventListener('war-before-print', () => seen.push('before'));
  el.addEventListener('war-after-print', () => seen.push('after'));
  window.dispatchEvent(new Event('beforeprint'));
  await settle(el);
  expect(a!.expanded).toBe(true);
  expect(c!.expanded).toBe(false);
  expect(b!.hidden).toBe(true);
  window.dispatchEvent(new Event('afterprint'));
  await settle(el);
  expect(c!.expanded).toBe(false);
  expect(a!.expanded).toBe(true);
  el.printIncludeFiltered = true;
  const spy = vi.fn();
  vi.stubGlobal('print', spy);
  window.print = spy;
  await el.print();
  expect(spy).toHaveBeenCalled();
  expect(b!.hidden).toBe(false);
  expect(b!.expanded).toBe(true);
  window.dispatchEvent(new Event('afterprint'));
  await settle(el);
  expect(b!.hidden).toBe(true);
  expect(b!.expanded).toBe(false);
  expect(seen).toEqual(['before', 'after', 'before', 'after']);
  el.printMode = 'none';
  window.dispatchEvent(new Event('beforeprint'));
  expect(seen).toHaveLength(4);
});

it('ACCO-A09-F21 prints only the scope, adds page breaks and a table of contents, print(options) overrides', async () => {
  const el = await mountGrouped({
    groups: [{ id: 'account' }, { id: 'notifications' }],
    selectionMode: 'multiple',
    selectedIds: ['a', 'b'],
    printScope: 'selected',
    printPageBreak: 'item',
    printToc: true,
  });
  window.print = vi.fn();
  window.dispatchEvent(new Event('beforeprint'));
  await settle(el);
  const by = (id: string) => el.getItems().find((i) => i.value === id)!;
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map(by);
  expect([a, b, c, d].map((i) => i!.hidden)).toEqual([
    false,
    false,
    true,
    true,
  ]);
  expect(a!.hasAttribute('data-print-break')).toBe(false);
  expect(b!.hasAttribute('data-print-break')).toBe(true);
  expect(a!.expanded && b!.expanded).toBe(true);
  const toc = [...el.shadowRoot!.querySelectorAll('.print-toc li')].map((n) =>
    n.textContent.replace(/\s+/g, ' ').trim(),
  );
  expect(toc).toEqual(['account: Profile', 'notifications: Email']);
  expect(sectionOf(el)).toEqual(['account', 'notifications']);
  window.dispatchEvent(new Event('afterprint'));
  await settle(el);
  expect([a, b, c, d].map((i) => i!.hidden)).toEqual([
    false,
    false,
    false,
    false,
  ]);
  expect(el.shadowRoot!.querySelector('.print-toc')).toBeNull();
  await el.print({
    printScope: 'all',
    printPageBreak: 'section',
    printToc: false,
  });
  await settle(el);
  expect(d!.hidden).toBe(false);
  expect(el.shadowRoot!.querySelectorAll('[data-print-break]')).toHaveLength(2);
  window.dispatchEvent(new Event('afterprint'));
  await settle(el);
  expect(el.printScope).toBe('selected');
  expect(el.printToc).toBe(true);
});

it('ACCO-A10-F18 infers payload types from event names', async () => {
  const el = await mountGrouped({ reorderable: true });
  const seen: number[] = [];
  const off = el.on('item-reorder', (event) => {
    expectTypeOf(event.detail.toIndex).toEqualTypeOf<number>();
    expectTypeOf(event.detail.order).toEqualTypeOf<string[]>();
    seen.push(event.detail.toIndex);
  });
  el.on('custom:analytics', (event) => {
    expectTypeOf(event.detail).toEqualTypeOf<unknown>();
  });
  // @ts-expect-error misspelled event names fail at compile time
  el.on('item-reordr', () => undefined);
  el.on('item-expand', (event) => {
    // @ts-expect-error unknown detail field
    void event.detail.toIndex;
  });
  expectTypeOf<
    WarAccordionEventMap<{ id: number }>['items-change']
  >().toEqualTypeOf<{
    items: ReadonlyArray<{ id: number } | null> | undefined;
  }>();
  el.reorderItem('a', 2);
  expect(seen).toEqual([2]);
  off();
  el.reorderItem('a', 0);
  expect(seen).toEqual([2]);
});

it('ACCO-A10-F19 queues calls made inside handlers, keeps lifecycles whole and limits chains', async () => {
  const el = await mountGrouped({ reentrancyLimit: 6 });
  const log: string[] = [];
  for (const name of [
    'before-expand',
    'item-expand',
    'expanded-change',
  ] as const)
    el.on(name, (event) =>
      log.push(`${name}:${(event.detail as { value: string }).value}`),
    );
  const off = el.on('item-expand', (event) => {
    if (event.detail.value === 'a') {
      const result = el.open('b');
      expect(result.status).toBe('queued');
      log.push('handler-returned');
    }
  });
  el.open('a');
  expect(log).toEqual([
    'before-expand:a',
    'item-expand:a',
    'handler-returned',
    'expanded-change:a',
    'before-expand:b',
    'item-expand:b',
    'expanded-change:b',
  ]);
  off();
  const order: number[] = [];
  const first = el.queue(() => order.push(1));
  const second = el.queue(() => order.push(2));
  await Promise.all([first, second]);
  expect(order).toEqual([1, 2]);
  const errors: string[] = [];
  el.on('error', (event) => errors.push(event.detail.code));
  const chain = el.on('item-expand', (event) => {
    el.open(event.detail.value === 'a' ? 'b' : 'a');
  });
  el.open('a');
  expect(errors).toEqual(['REENTRANCY_LIMIT']);
  chain();
});

it('ACCO-A10-F20 isolates nested instance events and cascades parentCollapse', async () => {
  const outer = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  outer.collapseDescendants = true;
  outer.innerHTML =
    '<war-accordion-item value="o" header="Outer"><div slot="panel"><war-accordion-list><war-accordion-item value="i" header="Inner"><p slot="panel">x</p></war-accordion-item></war-accordion-list></div></war-accordion-item>';
  document.body.append(outer);
  await settle(outer);
  const inner = outer.querySelector(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  await settle(inner);
  expect(inner.depth).toBe(1);
  expect(inner.parentInstance).toBe(outer);
  expect(outer.depth).toBe(0);
  const own: string[] = [];
  const innerOwn: string[] = [];
  const dom: Array<{ depth: number; instanceId: string }> = [];
  outer.on('item-expand', (event) => own.push(event.detail.value));
  inner.on('item-expand', (event) => innerOwn.push(event.detail.value));
  outer.addEventListener('war-item-expand', (event) =>
    dom.push(
      (event as CustomEvent<{ depth: number; instanceId: string }>).detail,
    ),
  );
  inner.open('i');
  expect(innerOwn).toEqual(['i']);
  expect(own).toEqual([]);
  expect(dom[0]).toMatchObject({ depth: 1, instanceId: inner.instanceId });
  outer.open('o');
  expect(own).toEqual(['o']);
  const sources: string[] = [];
  inner.on('item-collapse', (event) => sources.push(event.detail.source));
  outer.close('o');
  await new Promise((r) => setTimeout(r, 20));
  expect(sources).toEqual(['parentCollapse']);
});

it('ACCO-A11-F01 core keeps single/multiple state, ignores disabled toggles and unsubscribes', async () => {
  const { createAccordionCore } = await import('./accordion-core.js');
  const core = createAccordionCore({
    defaultValue: 'shipping',
    disabledItems: ['billing'],
  });
  for (const id of ['shipping', 'billing', 'review']) core.registerItem(id);
  expect(core.getState().value).toBe('shipping');
  const seen: string[] = [];
  const off = core.subscribe((change) => seen.push(change.itemId));
  expect(core.toggle('billing')).toBe(false);
  expect(seen).toEqual([]);
  expect(core.expand('review', 'user')).toBe(true);
  expect(core.getState().value).toBe('review');
  const locked = createAccordionCore({ collapsible: false, defaultValue: 'a' });
  expect(locked.collapse('a')).toBe(false);
  off();
  core.collapse('review');
  expect(seen).toEqual(['review']);
  const multi = createAccordionCore({ mode: 'multiple', defaultValue: ['a'] });
  multi.expand('b');
  expect(multi.getState().value).toEqual(['a', 'b']);
  multi.destroy();
  expect(multi.getState().items).toEqual([]);
});

async function formAccordion(
  mountStrategy: 'eager' | 'lazy' | 'unmount',
): Promise<{ el: WarAccordion; form: HTMLFormElement }> {
  const form = document.createElement('form');
  form.innerHTML = `<war-accordion-list expand-mode="multiple">${['shipping', 'billing'].map((name) => `<war-accordion-item value="${name}" header="${name}"><div slot="panel"><input name="${name}" value=""></div></war-accordion-item>`).join('')}</war-accordion-list>`;
  document.body.append(form);
  const el = form.querySelector(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.mountStrategy = mountStrategy;
  await settle(el);
  return { el, form };
}
const submitted = (form: HTMLFormElement) =>
  [...new FormData(form).entries()].map(
    ([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`,
  );

it('ACCO-A11-F11 keeps typed values of collapsed panels unless unmounted', async () => {
  const { el, form } = await formAccordion('eager');
  el.open('shipping');
  await settle(el);
  form.querySelector<HTMLInputElement>('[name=shipping]')!.value = '12 Main St';
  el.close('shipping');
  await settle(el);
  expect(submitted(form)).toContain('shipping=12 Main St');
  const item = el.getItems()[0]!;
  expect(item.shadowRoot!.querySelector('.panel')!.hasAttribute('hidden')).toBe(
    true,
  );
  form.remove();
  const unmount = await formAccordion('unmount');
  unmount.el.open('shipping');
  await settle(unmount.el);
  unmount.form.querySelector<HTMLInputElement>('[name=shipping]')!.value =
    'lost';
  unmount.el.close('shipping');
  await settle(unmount.el);
  await new Promise((r) => setTimeout(r, 400));
  expect(submitted(unmount.form).join()).not.toContain('shipping=lost');
});

it('ACCO-A11-F12 reveals invalid sections, counts errors and focuses the first field', async () => {
  const form = document.createElement('form');
  form.noValidate = true;
  form.innerHTML = `<war-accordion-list expand-mode="multiple">${['a', 'b', 'c'].map((n) => `<war-accordion-item value="${n}" header="${n}"><div slot="panel"><input name="${n}" ${n === 'c' ? '' : 'required'}></div></war-accordion-item>`).join('')}</war-accordion-list>`;
  document.body.append(form);
  const el = form.querySelector(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  await settle(el);
  const revealed: string[][] = [];
  el.on('invalid-reveal', (e) => revealed.push(e.detail.ids));
  form.reportValidity();
  await new Promise((r) => setTimeout(r, 10));
  await settle(el);
  expect(revealed).toEqual([['a']]);
  const [a, b] = el.getItems();
  expect(a!.expanded).toBe(true);
  expect(b!.expanded).toBe(false);
  expect(a!.errorCount).toBe(1);
  expect(b!.errorCount).toBe(1);
  await settle(el);
  expect(a!.shadowRoot!.querySelector('.error-badge')!.textContent).toBe(
    '1 error',
  );
  const input = a!.querySelector('input')!;
  input.value = 'ok';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(a!.errorCount).toBe(0);
  el.revealInvalid = 'all';
  el.reportInvalid('b', 2);
  expect(b!.errorCount).toBe(2);
  expect(b!.expanded).toBe(true);
  el.revealInvalid = 'off';
  el.reportInvalid('c', 1);
  expect(el.getItems()[2]!.expanded).toBe(false);
  expect(el.getItems()[2]!.errorCount).toBe(1);
});

it('ACCO-A11-F14 syncs the hash with replace/push, list format, unknown hashes and scroll options', async () => {
  const el = await mountGrouped({
    hashSync: true,
    expandMode: 'multiple',
    historyMode: 'replace',
    scrollMarginTop: 40,
  });
  const push = vi.spyOn(history, 'pushState');
  const replace = vi.spyOn(history, 'replaceState');
  el.getItems()[0]!
    .shadowRoot!.querySelector<HTMLButtonElement>('button[part=trigger]')!
    .click();
  await settle(el);
  expect(push).not.toHaveBeenCalled();
  expect(replace).toHaveBeenCalled();
  el.hashFormat = 'list';
  el.open('b');
  expect(replace.mock.lastCall![2]).toBe('#a,b');
  el.hashFormat = 'first';
  el.open('c');
  expect(replace.mock.lastCall![2]).toBe('#a');
  el.historyMode = 'push';
  el.getItems()[1]!
    .shadowRoot!.querySelector<HTMLButtonElement>('button[part=trigger]')!
    .click();
  expect(push).toHaveBeenCalled();
  const scroll = vi.fn();
  const target = el.getItems()[2]!;
  target.scrollIntoView = scroll;
  history.replaceState(null, '', '#nothing-here');
  window.dispatchEvent(new Event('hashchange'));
  expect(el.isExpanded('nothing-here')).toBe(false);
  history.replaceState(null, '', '#c');
  window.dispatchEvent(new Event('hashchange'));
  await new Promise((r) => setTimeout(r, 20));
  expect(target.expanded).toBe(true);
  expect(scroll).toHaveBeenCalled();
  expect(target.style.scrollMarginTop).toBe('40px');
  history.replaceState(null, '', '#');
});

it('ACCO-A11-F17 upgrades native details keeping the open state and fires upgrade once', async () => {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.innerHTML =
    '<details name="faq" id="q1"><summary>One</summary><p>First answer</p></details><details name="faq" id="q2" open><summary>Two</summary><p>Second answer</p></details>';
  const upgrades: number[] = [];
  el.addEventListener('war-upgrade', () => upgrades.push(1));
  el.renderMode = 'progressive';
  document.body.append(el);
  await settle(el);
  await settle(el);
  expect(el.querySelector('details')).toBeNull();
  const [one, two] = el.getItems();
  expect(one!.header).toBe('One');
  expect(two!.expanded).toBe(true);
  expect(one!.expanded).toBe(false);
  expect(el.expandMode).toBe('single');
  expect(two!.querySelector('[slot=panel]')!.textContent).toBe('Second answer');
  el.requestUpdate();
  await settle(el);
  expect(upgrades).toHaveLength(1);
});

it('ACCO-A11-F17 selection checkbox renders at the end position in the heading', async () => {
  const el = await mountGrouped({
    selectionMode: 'multiple',
    selectionPosition: 'end',
  });
  const heading = el.getItems()[0]!.shadowRoot!.querySelector('.heading')!;
  expect(heading.lastElementChild!.matches('.select-box, slot')).toBe(true);
  expect(heading.querySelector('.select-box')).not.toBeNull();
});

it('ACCO-A11-F18 loads panel content once with aria-busy, retry on error and one prefetch', async () => {
  const el = await mountGrouped({ prefetchOn: ['hover'], prefetchDelay: 0 });
  const [first, second] = el.getItems();
  let calls = 0;
  first!.loader = async () => {
    calls++;
    await new Promise((r) => setTimeout(r, 10));
    return 'chunk';
  };
  first!.loadingDelay = 0;
  let fail = true;
  second!.loader = () =>
    fail ? Promise.reject(new Error('offline')) : Promise.resolve('recovered');
  el.open('a');
  await first!.updateComplete;
  expect(
    first!.shadowRoot!.querySelector('.panel')!.getAttribute('aria-busy'),
  ).toBe('true');
  await new Promise((r) => setTimeout(r, 40));
  await first!.updateComplete;
  expect(
    first!.shadowRoot!.querySelector('.panel')!.hasAttribute('aria-busy'),
  ).toBe(false);
  el.close('a');
  el.open('a');
  await new Promise((r) => setTimeout(r, 30));
  expect(calls).toBe(1);
  el.open('b');
  await new Promise((r) => setTimeout(r, 20));
  await second!.updateComplete;
  const retry =
    second!.shadowRoot!.querySelector<HTMLButtonElement>('[part=retry]')!;
  expect(retry).not.toBeNull();
  fail = false;
  retry.click();
  await new Promise((r) => setTimeout(r, 20));
  await second!.updateComplete;
  expect(second!.shadowRoot!.querySelector('[part=content]')!.textContent).toBe(
    'recovered',
  );
  expect(el.getItems().length).toBe(4);
});

it('ACCO-A11-F19 supports waitUntil, rejection, prevention and silent API calls', async () => {
  const el = await mountGrouped({ expandMode: 'multiple' });
  const order: string[] = [];
  el.on('before-expand', (event) => order.push(`before:${event.detail.value}`));
  el.on('expanded-change', (event) =>
    order.push(`change:${event.detail.value}`),
  );
  const off = el.on('before-expand', (event) => {
    if (event.detail.value === 'a')
      event.detail.waitUntil(new Promise((r) => setTimeout(r, 10)));
    if (event.detail.value === 'b')
      event.detail.waitUntil(Promise.reject(new Error('no')));
    if (event.detail.value === 'c') event.preventDefault();
  });
  expect(el.open('a').status).toBe('pending');
  expect(el.isExpanded('a')).toBe(false);
  await new Promise((r) => setTimeout(r, 30));
  expect(el.isExpanded('a')).toBe(true);
  el.open('b');
  await new Promise((r) => setTimeout(r, 20));
  expect(el.isExpanded('b')).toBe(false);
  expect(el.open('c').status).toBe('blocked');
  expect(order.filter((entry) => entry.startsWith('change'))).toEqual([
    'change:a',
  ]);
  expect(el.open('c', { silent: true }).status).toBe('opened');
  expect(order.filter((entry) => entry === 'before:c')).toHaveLength(1);
  off();
});

it('ACCO-A11-F02 exposes value, value-change and item-toggle with controlled semantics', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = await mountGrouped({ expandMode: 'multiple' });
  const changes: Array<Record<string, unknown>> = [];
  const toggles: Array<Record<string, unknown>> = [];
  el.on('value-change', (e) => changes.push(e.detail));
  el.on('item-toggle', (e) => toggles.push(e.detail));
  el.setAttribute('value', 'a,b');
  await settle(el);
  expect(el.value).toEqual(['a', 'b']);
  expect(el.isExpanded('a') && el.isExpanded('b')).toBe(true);
  el.getItems()[2]!
    .shadowRoot!.querySelector<HTMLButtonElement>('button[part=trigger]')!
    .click();
  await settle(el);
  expect(changes[0]).toMatchObject({
    value: ['a', 'b', 'c'],
    previousValue: ['a', 'b'],
    source: 'user',
  });
  expect(toggles[0]).toMatchObject({ itemId: 'c', expanded: true });
  expect(el.isExpanded('c')).toBe(false);
  el.value = ['c'];
  await settle(el);
  expect(el.isExpanded('c')).toBe(true);
  el.expand('a');
  expect(changes.at(-1)).toMatchObject({ source: 'api' });
  el.value = undefined;
  await settle(el);
  expect(warn).toHaveBeenCalled();
  el.collapse('c');
  await settle(el);
  expect(el.isExpanded('c')).toBe(false);
  warn.mockRestore();
});
