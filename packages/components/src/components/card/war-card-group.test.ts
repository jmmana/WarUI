import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';
import { WarCardGroup } from './war-card-group.js';
import { dragging, loadState, sortCards, staggerDelays } from './card-group.js';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
  dragging.card = undefined;
  dragging.origin = undefined;
});

const settle = async (...els: Array<WarCardGroup | WarCard>): Promise<void> => {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    for (const el of els) await el.updateComplete;
  }
};

interface Spec {
  id: string;
  attrs?: Record<string, string>;
}
const spec = (ids: string[], attrs: Record<string, string> = {}): Spec[] =>
  ids.map((id) => ({ id, attrs }));

function makeCard({ id, attrs = {} }: Spec, heading = `Card-${id}`): WarCard {
  const card = new WarCard();
  card.id = id;
  card.setAttribute('heading', heading);
  for (const [name, value] of Object.entries(attrs))
    card.setAttribute(name, value);
  return card;
}

async function make(
  specs: Spec[],
  attrs: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<{ group: WarCardGroup; cards: WarCard[] }> {
  const group = new WarCardGroup();
  for (const [name, value] of Object.entries(attrs))
    group.setAttribute(name, value);
  const cards = specs.map((item) => makeCard(item));
  group.append(...cards);
  parent.append(group);
  await settle(group, ...cards);
  return { group, cards };
}

const faq = (ids: string[]): Spec[] =>
  spec(ids, { collapsible: '', body: 'Answer' });
const toggle = (card: WarCard): HTMLElement =>
  card.shadowRoot!.querySelector<HTMLElement>('[part~="toggle"]')!;
const open = (...cards: WarCard[]): string[] =>
  cards.filter((card) => card.expanded).map((card) => card.id);
// Event details are read loosely in these tests; `never` lets any field be compared or assigned.
type Detail = Record<string, never>;
const record = (el: Element, type: string): Array<CustomEvent<Detail>> => {
  const list: Array<CustomEvent<Detail>> = [];
  el.addEventListener(type, (event) => list.push(event as CustomEvent<Detail>));
  return list;
};
const live = (group: WarCardGroup): string =>
  group
    .shadowRoot!.querySelector('.sr-only')!
    .textContent.replace(/​/g, '')
    .trim();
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
const base = (group: WarCardGroup): HTMLElement =>
  group.shadowRoot!.querySelector('[part~="base"]')!;
const shown = (...cards: WarCard[]): string[] =>
  cards.filter((card) => card.visible).map((card) => card.id);

// F01
test('CARD-A06-F01: the group applies the same gap between child cards', async () => {
  const { group } = await make(spec(['a', 'b']), { gap: 'lg' });
  expect(base(group).getAttribute('style')).toContain(
    '--_gap:var(--war-space-lg)',
  );
  group.gap = '12px';
  await settle(group);
  expect(base(group).getAttribute('style')).toContain('--_gap:12px');
  group.gap = 'bogus';
  await settle(group);
  expect(base(group).getAttribute('style')).toContain(
    '--_gap:var(--war-space-md)',
  );
});
test('CARD-A06-F01: single mode keeps one selected card, multiple mode allows several, none blocks selection', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']), {
    'selection-mode': 'single',
  });
  cards[0]!.click();
  cards[1]!.click();
  await settle(group, ...cards);
  expect(cards.map((card) => card.selected)).toEqual([false, true, false]);
  const changes = record(group, 'war-group-selection-change');
  group.selectionMode = 'multiple';
  await settle(group, ...cards);
  cards[2]!.click();
  await settle(group, ...cards);
  expect(cards.map((card) => card.selected)).toEqual([false, true, true]);
  expect(changes.at(-1)!.detail).toEqual({
    selected: ['b', 'c'],
    mode: 'multiple',
  });
  group.selectionMode = 'none';
  await settle(group, ...cards);
  expect(cards.map((card) => card.selected)).toEqual([false, false, false]);
  cards[0]!.click();
  await settle(group, ...cards);
  expect(cards[0]!.selected).toBe(false);
});
test('CARD-A06-F01: single mode trims preselected cards to the first one', async () => {
  const { cards } = await make(
    [
      { id: 'a', attrs: { selected: '' } },
      { id: 'b', attrs: { selected: '' } },
    ],
    { 'selection-mode': 'single' },
  );
  expect(cards.map((card) => card.selected)).toEqual([true, false]);
});
test('CARD-A06-F01: arrow keys move focus across the cards of the group and follow the orientation', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']), {
    'selection-mode': 'multiple',
  });
  cards[0]!.focus();
  key(cards[0]!, 'ArrowDown');
  expect(document.activeElement).toBe(cards[1]);
  key(cards[1]!, 'ArrowRight');
  expect(document.activeElement).toBe(cards[1]);
  key(cards[1]!, 'End');
  expect(document.activeElement).toBe(cards[2]);
  group.orientation = 'horizontal';
  await settle(group, ...cards);
  key(cards[2]!, 'ArrowLeft');
  expect(document.activeElement).toBe(cards[1]);
  expect(cards.map((card) => card.tabIndex)).toEqual([-1, 0, -1]);
});
test('CARD-A06-F01: single mode exposes a radiogroup of radios and an authored role is kept', async () => {
  const { group, cards } = await make(spec(['a', 'b']), {
    'selection-mode': 'single',
    label: 'Plans',
  });
  expect(group.getAttribute('role')).toBe('radiogroup');
  expect(group.getAttribute('aria-label')).toBe('Plans');
  expect(cards[0]!.shadowRoot!.querySelector('[role="radio"]')).not.toBeNull();
  group.selectionMode = 'multiple';
  await settle(group, ...cards);
  expect(group.getAttribute('role')).toBe('group');
  const authored = await make([], { role: 'list' });
  expect(authored.group.getAttribute('role')).toBe('list');
});
test('CARD-A06-F01: an empty group, nested groups and non-card children are handled', async () => {
  const empty = await make([]);
  expect(empty.group.cards()).toEqual([]);
  const outer = new WarCardGroup();
  const inner = new WarCardGroup();
  const a = makeCard({ id: 'a' });
  const b = makeCard({ id: 'b' });
  const note = document.createElement('p');
  inner.append(b);
  outer.append(a, inner, note);
  document.body.append(outer);
  await settle(outer, inner, a, b);
  expect(outer.cards()).toEqual([a]);
  expect(inner.cards()).toEqual([b]);
});

// F02
test('CARD-A06-F02: expanding a card collapses the other expanded card', async () => {
  const { group, cards } = await make(faq(['a', 'b', 'c']), {
    'exclusive-expand': '',
  });
  const events = record(group, 'war-group-expansion-change');
  toggle(cards[0]!).click();
  toggle(cards[1]!).click();
  await settle(group, ...cards);
  expect(open(...cards)).toEqual(['b']);
  expect(group.expandedId).toBe('b');
  expect(events.at(-1)!.detail).toMatchObject({
    id: 'b',
    expanded: true,
    expandedIds: ['b'],
  });
});
test('CARD-A06-F02: exclusive behaviour can be turned off', async () => {
  const { group, cards } = await make(faq(['a', 'b']), {
    'exclusive-expand': '',
  });
  group.exclusiveExpand = false;
  await settle(group, ...cards);
  toggle(cards[0]!).click();
  toggle(cards[1]!).click();
  await settle(group, ...cards);
  expect(open(...cards)).toEqual(['a', 'b']);
  expect(group.expandedId).toBe('a b');
});
test('CARD-A06-F02: expandedId sets the expanded card from outside', async () => {
  const { group, cards } = await make(faq(['a', 'b']), {
    'exclusive-expand': '',
  });
  group.expandedId = 'a';
  await settle(group, ...cards);
  expect(open(...cards)).toEqual(['a']);
  group.expandedId = 'b';
  await settle(group, ...cards);
  expect(open(...cards)).toEqual(['b']);
  expect(toggle(cards[1]!).getAttribute('aria-expanded')).toBe('true');
  expect(toggle(cards[0]!).getAttribute('aria-expanded')).toBe('false');
});
test('CARD-A06-F02: disabled cards are not expanded, rapid toggles settle on one card and an empty group is fine', async () => {
  const { group, cards } = await make(
    [
      { id: 'a', attrs: { collapsible: '', body: 'x', disabled: '' } },
      ...faq(['b', 'c']),
    ],
    { 'exclusive-expand': '' },
  );
  group.expandedId = 'a';
  await settle(group, ...cards);
  expect(open(...cards)).toEqual([]);
  for (const card of [cards[1]!, cards[2]!, cards[1]!, cards[2]!])
    toggle(card).click();
  await settle(group, ...cards);
  expect(open(...cards)).toHaveLength(1);
  const empty = await make([], {
    'exclusive-expand': '',
    'expanded-id': 'zzz',
  });
  expect(empty.group.cards()).toEqual([]);
});
test('CARD-A06-F02: expansion state is exposed through aria-expanded on the toggles', async () => {
  const { group, cards } = await make(faq(['a', 'b']), {
    'exclusive-expand': '',
  });
  toggle(cards[0]!).click();
  toggle(cards[1]!).click();
  await settle(group, ...cards);
  const states = cards.map((card) =>
    toggle(card).getAttribute('aria-expanded'),
  );
  expect(states).toEqual(['false', 'true']);
});

// F03
test('CARD-A06-F03: a controlled card only changes when expanded is set', async () => {
  const card = makeCard({
    id: 'a',
    attrs: { collapsible: '', body: 'x', controlled: '' },
  });
  document.body.append(card);
  await settle(card);
  const events = record(card, 'war-expand-change');
  toggle(card).click();
  await settle(card);
  expect(card.expanded).toBe(false);
  expect(events[0]!.detail).toEqual({ expanded: true });
  card.expanded = true;
  await settle(card);
  expect(toggle(card).getAttribute('aria-expanded')).toBe('true');
  card.expanded = undefined as unknown as boolean;
  await settle(card);
  expect(toggle(card).getAttribute('aria-expanded')).toBe('false');
});
test('CARD-A06-F03: user interaction fires change events so the parent can update its state', async () => {
  const card = makeCard({
    id: 'a',
    attrs: { collapsible: '', body: 'x', controlled: '' },
  });
  document.body.append(card);
  card.addEventListener('war-expand-change', (event) => {
    card.expanded = (
      event as CustomEvent<{ expanded: boolean }>
    ).detail.expanded;
  });
  await settle(card);
  toggle(card).click();
  await settle(card);
  expect(card.expanded).toBe(true);
  toggle(card).click();
  await settle(card);
  expect(card.expanded).toBe(false);
});
test('CARD-A06-F03: a controlled group requests changes and follows expandedId, also when exclusive', async () => {
  const { group, cards } = await make(faq(['a', 'b']), {
    controlled: '',
    'exclusive-expand': '',
    'expanded-id': 'a',
  });
  expect(open(...cards)).toEqual(['a']);
  const events = record(group, 'war-group-expansion-change');
  toggle(cards[1]!).click();
  await settle(group, ...cards);
  expect(open(...cards)).toEqual(['a']);
  expect(events[0]!.detail).toMatchObject({
    id: 'b',
    expanded: true,
    expandedId: 'b',
    controlled: true,
  });
  group.expandedId = events[0]!.detail.expandedId!;
  await settle(group, ...cards);
  expect(open(...cards)).toEqual(['b']);
});
test('CARD-A06-F03: undefined expandedId closes everything and conflicting ids keep the first when exclusive', async () => {
  const { group, cards } = await make(faq(['a', 'b']), {
    controlled: '',
    'exclusive-expand': '',
    'expanded-id': 'b a',
  });
  expect(open(...cards)).toEqual(['b']);
  group.expandedId = undefined as unknown as string;
  await settle(group, ...cards);
  expect(group.expandedId).toBe('');
  expect(open(...cards)).toEqual([]);
});
test('CARD-A06-F03: external changes move focus to the opened card only when configured', async () => {
  const { group, cards } = await make(faq(['a', 'b']), {
    'focus-expanded': '',
  });
  group.expandedId = 'b';
  await settle(group, ...cards);
  expect(cards[1]!.shadowRoot!.activeElement).toBe(toggle(cards[1]!));
  (document.activeElement as HTMLElement).blur();
  const quiet = await make(faq(['x', 'y']));
  quiet.group.expandedId = 'y';
  await settle(quiet.group, ...quiet.cards);
  expect(document.activeElement).not.toBe(quiet.cards[1]);
});

// F04
test('CARD-A06-F04: bind updates content in place and reports what changed', async () => {
  const card = makeCard({ id: 'a' });
  document.body.append(card);
  await settle(card);
  const names = card.bind({
    heading: 'Home 2 - Away 1',
    body: 'Live',
    unknown: 'x',
  });
  await settle(card);
  expect(names).toEqual(['heading', 'body']);
  expect(card.heading).toBe('Home 2 - Away 1');
  expect(card.shadowRoot!.textContent).toContain('Home 2 - Away 1');
  expect(card.bind({ heading: 'Home 2 - Away 1' })).toEqual([]);
});
test('CARD-A06-F04: the rendered nodes and focus survive an update', async () => {
  const card = makeCard({ id: 'a', attrs: { interactive: '', body: 'one' } });
  document.body.append(card);
  await settle(card);
  card.focus();
  const header = card.shadowRoot!.querySelector('[part~="header"]');
  card.bind({ heading: 'Score 3', body: 'two' });
  await settle(card);
  expect(card.shadowRoot!.querySelector('[part~="header"]')).toBe(header);
  expect(document.activeElement).toBe(card);
});
test('CARD-A06-F04: the update flash restarts only when a replay is requested', async () => {
  vi.useFakeTimers();
  const card = makeCard({ id: 'a', attrs: { 'live-updates': '' } });
  document.body.append(card);
  await card.updateComplete;
  card.heading = 'Two';
  await card.updateComplete;
  expect(card.hasAttribute('data-updated')).toBe(true);
  const removed = vi.spyOn(card, 'removeAttribute');
  card.heading = 'Three';
  await card.updateComplete;
  expect(removed).not.toHaveBeenCalledWith('data-updated');
  card.bind({}, { replay: true });
  expect(removed).toHaveBeenCalledWith('data-updated');
  vi.advanceTimersByTime(800);
  expect(card.hasAttribute('data-updated')).toBe(false);
});
test('CARD-A06-F04: significant changes are announced only with live-updates', async () => {
  const card = makeCard({
    id: 'a',
    attrs: { 'live-updates': '', body: 'Score 1-0' },
  });
  document.body.append(card);
  await settle(card);
  const status = (): string =>
    card.shadowRoot!.querySelector('.sr-only[role="status"]')!.textContent;
  card.body = 'Score 2-0';
  await settle(card);
  expect(status()).toBe('Card-a updated: Score 2-0');
  const quiet = makeCard({ id: 'b', attrs: { body: 'x' } });
  document.body.append(quiet);
  await settle(quiet);
  quiet.body = 'y';
  await settle(quiet);
  expect(
    quiet.shadowRoot!.querySelector('.sr-only[role="status"]')!.textContent,
  ).toBe('');
});
test('CARD-A06-F04: updating an expanded card with a new set of actions keeps it expanded', async () => {
  const card = makeCard({
    id: 'a',
    attrs: { collapsible: '', expanded: '', body: 'x' },
  });
  card.primaryAction = { id: 'one', label: 'One' };
  document.body.append(card);
  await settle(card);
  card.primaryAction = { id: 'two', label: 'Two' };
  card.secondaryActions = [{ id: 'three', label: 'Three' }];
  await settle(card);
  expect(card.expanded).toBe(true);
  expect(card.shadowRoot!.textContent).toContain('Two');
  expect(card.shadowRoot!.textContent).not.toContain('One');
});

// F05
test('CARD-A06-F05: cards that fail the filter are hidden from view and from the accessibility tree', async () => {
  const { group, cards } = await make([
    { id: 'a', attrs: { 'data-category': 'shoes' } },
    { id: 'b', attrs: { 'data-category': 'hats' } },
    { id: 'c', attrs: { 'data-category': 'shoes' } },
  ]);
  group.filter = 'category:shoes';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['a', 'c']);
  expect(cards[1]!.hasAttribute('hidden')).toBe(true);
  group.filter = 'card-b';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['b']);
});
test('CARD-A06-F05: clearing the filter restores every card', async () => {
  const { group, cards } = await make(spec(['a', 'b']));
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['a']);
  group.clearFilter();
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['a', 'b']);
  expect(cards[1]!.hasAttribute('hidden')).toBe(false);
});
test('CARD-A06-F05: the filter lives on the group and accepts a predicate, dim mode and result announcements', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']), {
    'announce-results': '',
  });
  const events = record(group, 'war-group-filter');
  group.predicate = (card) => card.id !== 'b';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['a', 'c']);
  expect(live(group)).toBe('2 of 3 shown');
  expect(events.at(-1)!.detail).toEqual({ filter: '', visible: 2, total: 3 });
  group.predicate = undefined;
  group.filterMode = 'dim';
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['a', 'b', 'c']);
  expect(cards[1]!.getAttribute('aria-hidden')).toBe('true');
  expect(cards[1]!.hasAttribute('inert')).toBe(true);
  expect(cards[0]!.hasAttribute('aria-hidden')).toBe(false);
});
test('CARD-A06-F05: a filter matching nothing or everything, and rapid changes, end in a consistent state', async () => {
  const { group, cards } = await make(spec(['a', 'b']));
  group.filter = 'zzz';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual([]);
  group.filter = 'card';
  group.filter = 'card-b';
  group.filter = 'card';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['a', 'b']);
});
test('CARD-A06-F05: a card can be hidden with visible=false and stays hidden after the filter clears', async () => {
  const { group, cards } = await make([
    { id: 'a', attrs: { visible: 'false' } },
    { id: 'b' },
  ]);
  expect(cards[0]!.hidden).toBe(true);
  group.filter = 'card';
  await settle(group, ...cards);
  group.filter = '';
  await settle(group, ...cards);
  expect(shown(...cards)).toEqual(['b']);
  cards[0]!.visible = true;
  await settle(cards[0]!);
  expect(cards[0]!.hidden).toBe(false);
});

// F06
function stubAnimate(cards: WarCard[]) {
  const calls: Array<{ card: WarCard; delay: number; fill: string }> = [];
  const cancel = vi.fn();
  for (const card of cards)
    (card as unknown as { animate: unknown }).animate = (
      _f: unknown,
      options: KeyframeAnimationOptions,
    ) => {
      calls.push({
        card,
        delay: Number(options.delay),
        fill: String(options.fill),
      });
      return { finished: Promise.resolve(), cancel };
    };
  return { calls, cancel };
}
test('CARD-A06-F06: each subsequent card starts after the configured delay', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']), {
    stagger: 'both',
    'stagger-delay': '50',
  });
  const { calls } = stubAnimate(cards);
  await group.enter();
  expect(calls.map((call) => call.delay)).toEqual([0, 50, 100]);
  expect(calls.every((call) => call.fill === 'backwards')).toBe(true);
});
test('CARD-A06-F06: stagger can be disabled and reduced motion skips it', async () => {
  const { group, cards } = await make(spec(['a', 'b']), { stagger: 'exit' });
  const { calls } = stubAnimate(cards);
  const events = record(group, 'war-group-stagger');
  await group.enter();
  expect(calls).toHaveLength(0);
  expect(events[0]!.detail.skipped).toBe('disabled');
  group.stagger = 'both';
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  await group.enter();
  expect(calls).toHaveLength(0);
  expect(events[1]!.detail.skipped).toBe('reduced-motion');
});
test('CARD-A06-F06: exit animations can be staggered too', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']), {
    stagger: 'both',
    'stagger-delay': '30',
  });
  const { calls } = stubAnimate(cards);
  await group.exit();
  expect(calls.map((call) => call.delay)).toEqual([0, 30, 60]);
  expect(calls.every((call) => call.fill === 'forwards')).toBe(true);
});
test('CARD-A06-F06: single cards, zero delay and long lists keep the cascade short', () => {
  expect(staggerDelays(1, 60)).toEqual([0]);
  expect(staggerDelays(3, 0)).toEqual([0, 0, 0]);
  const long = staggerDelays(100, 60);
  expect(long[0]).toBe(0);
  expect(Math.max(...long)).toBeLessThanOrEqual(400);
  expect(long).toEqual([...long].sort((a, b) => a - b));
});
test('CARD-A06-F06: a new sequence interrupts the running one', async () => {
  const { group, cards } = await make(spec(['a', 'b']), { stagger: 'both' });
  const { cancel } = stubAnimate(cards);
  void group.enter();
  await group.exit();
  expect(cancel).toHaveBeenCalledTimes(2);
});
test('CARD-A06-F06: cards entering through the filter animate and stay interactive', async () => {
  const { group, cards } = await make(spec(['a', 'b']), {
    stagger: 'enter',
    filter: 'card-a',
  });
  const { calls } = stubAnimate(cards);
  group.filter = '';
  await settle(group, ...cards);
  expect(calls.map((call) => call.card.id)).toEqual(['b']);
  expect(group.hasAttribute('inert')).toBe(false);
  expect(cards[1]!.hasAttribute('inert')).toBe(false);
});

// F07
const items = (n: number): string[] =>
  Array.from({ length: n }, (_, i) => `Item ${i}`);
async function makeVirtual(
  n: number,
  attrs: Record<string, string> = {},
): Promise<WarCardGroup> {
  const group = new WarCardGroup();
  group.setAttribute('virtual', '');
  group.setAttribute('virtual-height', '400px');
  group.setAttribute('estimate-size', '100');
  group.setAttribute('overscan', '2');
  for (const [name, value] of Object.entries(attrs))
    group.setAttribute(name, value);
  group.items = items(n);
  group.renderItem = (item, index) => {
    const card = new WarCard();
    card.heading = String(item);
    card.id = `v${index}`;
    return card;
  };
  document.body.append(group);
  await settle(group);
  return group;
}
const rendered = (group: WarCardGroup): string[] =>
  [...group.shadowRoot!.querySelectorAll<HTMLElement>('[data-index]')].map(
    (el) => el.dataset['index']!,
  );
test('CARD-A06-F07: the DOM only holds the window of cards plus the overscan', async () => {
  const group = await makeVirtual(5000);
  expect(rendered(group)).toEqual(['0', '1', '2', '3', '4', '5']);
  expect(group.shadowRoot!.querySelectorAll('war-card').length).toBeLessThan(
    10,
  );
  const spacer =
    group.shadowRoot!.querySelector<HTMLElement>('[part~="spacer"]')!;
  expect(spacer.style.height).toBe('500000px');
});
test('CARD-A06-F07: scrolling moves the window and keeps the node count bounded', async () => {
  const group = await makeVirtual(5000);
  const viewport =
    group.shadowRoot!.querySelector<HTMLElement>('[part~="viewport"]')!;
  viewport.scrollTop = 10000;
  viewport.dispatchEvent(new Event('scroll'));
  await settle(group);
  const indexes = rendered(group).map(Number);
  expect(indexes[0]).toBe(98);
  expect(indexes.at(-1)).toBe(105);
  group.scrollToIndex(4000);
  await settle(group);
  expect(rendered(group).map(Number)).toContain(4000);
  expect(rendered(group).length).toBeLessThan(10);
});
test('CARD-A06-F07: measured heights replace the estimates', async () => {
  const group = await makeVirtual(100);
  const spacer = (): string =>
    group.shadowRoot!.querySelector<HTMLElement>('[part~="spacer"]')!.style
      .height;
  expect(spacer()).toBe('10000px');
  const descriptor = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'offsetHeight',
  );
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 200,
  });
  try {
    group.requestUpdate();
    await settle(group);
    expect(Number.parseInt(spacer())).toBeGreaterThan(10000);
  } finally {
    if (descriptor)
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', descriptor);
    else
      delete (HTMLElement.prototype as unknown as Record<string, unknown>)[
        'offsetHeight'
      ];
  }
});
test('CARD-A06-F07: total count and position are exposed to assistive technology', async () => {
  const group = await makeVirtual(300, { label: 'Catalogue' });
  const row = group.shadowRoot!.querySelector('[data-index="3"]')!;
  expect(row.getAttribute('role')).toBe('listitem');
  expect(row.getAttribute('aria-posinset')).toBe('4');
  expect(row.getAttribute('aria-setsize')).toBe('300');
  expect(
    group.shadowRoot!.querySelector('[part~="viewport"]')!.getAttribute('role'),
  ).toBe('list');
});
test('CARD-A06-F07: variable item counts, a jump past the end and an emptied list are handled', async () => {
  const group = await makeVirtual(10);
  group.scrollToIndex(999);
  await settle(group);
  expect(rendered(group).map(Number)).toContain(9);
  group.items = [];
  await settle(group);
  expect(rendered(group)).toEqual([]);
  expect(
    group.shadowRoot!.querySelector('[part~="empty"]')!.hasAttribute('hidden'),
  ).toBe(false);
});

// F08
const ranked = (specs: Array<[string, string]>): Spec[] =>
  specs.map(([id, priority]) => ({ id, attrs: { 'data-priority': priority } }));
const order = (group: WarCardGroup): string[] =>
  group.cards().map((card) => card.id);
test('CARD-A06-F08: sortBy reorders the cards and the DOM follows', async () => {
  const { group, cards } = await make(
    ranked([
      ['a', '3'],
      ['b', '10'],
      ['c', '2'],
    ]),
  );
  const events = record(group, 'war-group-sort');
  group.sortBy = 'priority';
  await settle(group, ...cards);
  expect(order(group)).toEqual(['c', 'a', 'b']);
  expect(events.at(-1)!.detail).toEqual({
    sortBy: 'priority',
    direction: 'asc',
    order: ['c', 'a', 'b'],
  });
  group.sortDirection = 'desc';
  await settle(group, ...cards);
  expect(order(group)).toEqual(['b', 'a', 'c']);
});
test('CARD-A06-F08: visual positions match and the original order can be restored', async () => {
  const { group, cards } = await make(
    ranked([
      ['a', '3'],
      ['b', '1'],
      ['c', '2'],
    ]),
  );
  group.sortBy = 'priority';
  await settle(group, ...cards);
  expect([...group.children].map((el) => el.id)).toEqual(['b', 'c', 'a']);
  group.sortBy = '';
  await settle(group, ...cards);
  expect(order(group)).toEqual(['a', 'b', 'c']);
  expect(live(group)).toBe('Original order restored');
});
test('CARD-A06-F08: equal keys keep their relative order and a comparator can be supplied', async () => {
  const { group, cards } = await make(
    ranked([
      ['a', '1'],
      ['b', '1'],
      ['c', '0'],
    ]),
  );
  group.sortBy = 'priority';
  await settle(group, ...cards);
  expect(order(group)).toEqual(['c', 'a', 'b']);
  group.sortBy = '';
  group.comparator = (x, y) => y.id.localeCompare(x.id);
  await settle(group, ...cards);
  expect(order(group)).toEqual(['c', 'b', 'a']);
});
test('CARD-A06-F08: sorting is announced, already sorted lists do not fire again, and filtered cards are sorted too', async () => {
  const { group, cards } = await make(
    ranked([
      ['b', '2'],
      ['a', '1'],
    ]),
  );
  const events = record(group, 'war-group-sort');
  group.sortBy = 'priority';
  await settle(group, ...cards);
  expect(live(group)).toBe('Sorted by priority, ascending');
  const count = events.length;
  group.requestUpdate();
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(events).toHaveLength(count);
  expect(order(group)).toEqual(['a', 'b']);
  expect(shown(...cards)).toEqual(['a']);
});
test('CARD-A06-F08: the focused card keeps focus after a sort', async () => {
  const { group, cards } = await make(
    ranked([
      ['a', '3'],
      ['b', '1'],
    ]).map((item) => ({ ...item, attrs: { ...item.attrs, interactive: '' } })),
  );
  cards[0]!.focus();
  group.sortBy = 'priority';
  await settle(group, ...cards);
  expect(order(group)).toEqual(['b', 'a']);
  expect(document.activeElement).toBe(cards[0]);
});

// F09
async function board(): Promise<{
  todo: WarCardGroup;
  done: WarCardGroup;
  a: WarCard;
  b: WarCard;
}> {
  const host = document.createElement('div');
  document.body.append(host);
  const todo = await make(
    spec(['a', 'b'], { reorderable: '', interactive: '' }),
    { 'drag-group': 'board', label: 'To do', id: 'todo' },
    host,
  );
  const done = await make(
    [],
    { 'drag-group': 'board', label: 'Done', id: 'done' },
    host,
  );
  return {
    todo: todo.group,
    done: done.group,
    a: todo.cards[0]!,
    b: todo.cards[1]!,
  };
}
const dragEvent = (type: string, init: Record<string, unknown> = {}): Event =>
  Object.assign(
    new Event(type, { bubbles: true, cancelable: true, composed: true }),
    init,
  );
test('CARD-A06-F09: a card is dragged from one group and dropped on another', async () => {
  const { todo, done, a } = await board();
  const moves = record(done, 'war-group-move');
  a.dispatchEvent(dragEvent('dragstart'));
  expect(dragging.card).toBe(a);
  done.dispatchEvent(dragEvent('dragover'));
  const drop = dragEvent('drop');
  done.dispatchEvent(drop);
  expect(drop.defaultPrevented).toBe(true);
  expect(a.parentElement).toBe(done);
  expect(todo.cards().map((card) => card.id)).toEqual(['b']);
  expect(moves).toHaveLength(1);
});
test('CARD-A06-F09: valid and invalid targets are distinguished', async () => {
  const { todo, done, a } = await board();
  const other = await make([], { 'drag-group': 'other' });
  a.dispatchEvent(dragEvent('dragstart'));
  const over = dragEvent('dragover');
  done.dispatchEvent(over);
  expect(done.dropTarget).toBe('valid');
  expect(over.defaultPrevented).toBe(true);
  const refused = dragEvent('dragover');
  other.group.dispatchEvent(refused);
  expect(other.group.dropTarget).toBe('invalid');
  expect(refused.defaultPrevented).toBe(false);
  todo.dispatchEvent(dragEvent('dragover'));
  expect(todo.dropTarget).toBe('none');
  done.acceptDrop = () => false;
  done.dispatchEvent(dragEvent('dragover'));
  expect(done.dropTarget).toBe('invalid');
  a.dispatchEvent(dragEvent('dragend'));
  expect(done.dropTarget).toBe('none');
});
test('CARD-A06-F09: the move event names the source and target groups and can be canceled', async () => {
  const { todo, done, a } = await board();
  const moves = record(done, 'war-group-move');
  done.addEventListener('war-group-move', (event) => event.preventDefault());
  expect(todo.moveCard(a, done)).toBe(false);
  expect(a.parentElement).toBe(todo);
  expect(moves[0]!.detail).toEqual({
    id: 'a',
    via: 'api',
    index: 0,
    source: { id: 'todo', label: 'To do' },
    target: { id: 'done', label: 'Done' },
  });
});
test('CARD-A06-F09: dropping on the source group or on a group of another family does nothing', async () => {
  const { todo, a, b } = await board();
  const other = await make([], { 'drag-group': 'other' });
  a.dispatchEvent(dragEvent('dragstart'));
  todo.dispatchEvent(dragEvent('dragover'));
  todo.dispatchEvent(dragEvent('drop'));
  other.group.dispatchEvent(dragEvent('drop'));
  expect(todo.cards()).toEqual([a, b]);
  expect(todo.moveCard(a, todo)).toBe(false);
  expect(todo.moveCard(a, other.group)).toBe(false);
});
test('CARD-A06-F09: Alt+Shift+Arrow moves the focused card to the next group', async () => {
  const { todo, done, a } = await board();
  a.focus();
  const event = key(a, 'ArrowRight', { altKey: true, shiftKey: true });
  expect(event.defaultPrevented).toBe(true);
  await settle(todo, done, a);
  expect(a.parentElement).toBe(done);
  expect(document.activeElement).toBe(a);
  expect(live(done)).toBe('Moved Card-a to Done');
  key(a, 'ArrowLeft', { altKey: true, shiftKey: true });
  expect(a.parentElement).toBe(todo);
});
test('CARD-A06-F09: dropping next to a card inserts it at that position and nested groups stay separate', async () => {
  const { done, a } = await board();
  const filled = await make(spec(['x', 'y']), { 'drag-group': 'board' });
  a.dispatchEvent(dragEvent('dragstart'));
  const target = filled.cards[0]!;
  target.getBoundingClientRect = () =>
    ({ top: 0, height: 10, left: 0, width: 10 }) as DOMRect;
  const drop = dragEvent('drop', { clientY: 9 });
  target.dispatchEvent(drop);
  expect(filled.group.cards().map((card) => card.id)).toEqual(['x', 'a', 'y']);
  expect(done.cards()).toEqual([]);
});

// F10
function memory(limit = Infinity) {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (v.length > limit) throw new Error('QuotaExceededError');
      data.set(k, v);
    },
    removeItem: (k: string) => void data.delete(k),
  };
}
const persisted = (
  specs: Spec[],
  storage: ReturnType<typeof memory>,
  extra: Record<string, string> = {},
) =>
  make(specs, { 'persist-state': '', 'storage-key': 'faq', ...extra }).then(
    ({ group, cards }) => ({ group, cards }),
  );
async function withStorage(
  specs: Spec[],
  storage: ReturnType<typeof memory>,
  extra: Record<string, string> = {},
) {
  const group = new WarCardGroup();
  group.storage = storage;
  group.setAttribute('persist-state', '');
  group.setAttribute('storage-key', 'faq');
  for (const [k, v] of Object.entries(extra)) group.setAttribute(k, v);
  const cards = specs.map((item) => makeCard(item));
  group.append(...cards);
  document.body.append(group);
  await settle(group, ...cards);
  return { group, cards };
}
void persisted;
test('CARD-A06-F10: expanded and selected state is written to storage', async () => {
  const storage = memory();
  const { group, cards } = await withStorage(
    spec(['a', 'b'], { collapsible: '', body: 'x' }),
    storage,
    { 'selection-mode': 'multiple' },
  );
  toggle(cards[1]!).click();
  cards[0]!.click();
  await settle(group, ...cards);
  expect(JSON.parse(storage.data.get('faq')!)).toEqual({
    v: 1,
    expanded: ['b'],
    selected: ['a'],
  });
});
test('CARD-A06-F10: state is restored on a later mount with the same key and does not move focus', async () => {
  const storage = memory();
  storage.data.set(
    'faq',
    JSON.stringify({ v: 1, expanded: ['b', 'gone'], selected: ['a'] }),
  );
  const events: string[] = [];
  document.addEventListener('war-group-persist', (e) =>
    events.push((e as CustomEvent<Detail>).detail['action']!),
  );
  const { cards } = await withStorage(
    spec(['a', 'b'], { collapsible: '', body: 'x' }),
    storage,
    { 'selection-mode': 'multiple' },
  );
  expect(open(...cards)).toEqual(['b']);
  expect(cards[0]!.selected).toBe(true);
  expect(events).toContain('restore');
  expect(document.activeElement).toBe(document.body);
});
test('CARD-A06-F10: persistence can be disabled or cleared', async () => {
  const storage = memory();
  storage.data.set(
    'faq',
    JSON.stringify({ v: 1, expanded: ['a'], selected: [] }),
  );
  const { group, cards } = await withStorage(
    spec(['a'], { collapsible: '', body: 'x' }),
    storage,
    { 'exclusive-expand': '' },
  );
  expect(open(...cards)).toEqual(['a']);
  expect(group.clearPersisted()).toBe(true);
  expect(storage.data.has('faq')).toBe(false);
  group.persistState = false;
  toggle(cards[0]!).click();
  await settle(group, ...cards);
  expect(storage.data.has('faq')).toBe(false);
});
test('CARD-A06-F10: a full storage is reported and conflicting or damaged data is ignored', async () => {
  const full = memory(1);
  const { group, cards } = await withStorage(
    spec(['a'], { collapsible: '', body: 'x' }),
    full,
  );
  const events = record(group, 'war-group-persist');
  toggle(cards[0]!).click();
  await settle(group, ...cards);
  expect(events.at(-1)!.detail).toEqual({ action: 'error', key: 'faq' });
  const broken = memory();
  broken.data.set('faq', '{not json');
  const second = await withStorage(
    spec(['a'], { collapsible: '', body: 'x' }),
    broken,
  );
  expect(open(...second.cards)).toEqual([]);
  broken.data.set('faq', JSON.stringify({ v: 99, expanded: ['a'] }));
  const third = await withStorage(
    spec(['a'], { collapsible: '', body: 'x' }),
    broken,
  );
  expect(open(...third.cards)).toEqual([]);
});

// F11
test('CARD-A06-F11: changes inside a batch do not lay out until it ends', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']));
  const layouts = record(group, 'war-group-layout');
  const before = layouts.length;
  group.batch.begin();
  cards[0]!.remove();
  group.filter = 'card-b';
  group.append(makeCard({ id: 'd' }));
  await settle(group);
  expect(layouts.length).toBe(before);
  group.batch.end();
  await settle(group);
  expect(layouts.length).toBe(before + 1);
});
test('CARD-A06-F11: removing three cards and adding five gives one layout pass', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c', 'd']));
  const layouts = record(group, 'war-group-layout');
  group.batch(() => {
    for (const card of cards.slice(0, 3)) card.remove();
    for (const id of ['n1', 'n2', 'n3', 'n4', 'n5'])
      group.append(makeCard({ id }));
  });
  await settle(group);
  expect(layouts).toHaveLength(1);
  expect(layouts[0]!.detail).toEqual({
    reason: 'update',
    total: 6,
    visible: 6,
  });
});
test('CARD-A06-F11: nested batches release the layout only at the outermost end and stray ends are ignored', async () => {
  const { group } = await make(spec(['a']));
  const layouts = record(group, 'war-group-layout');
  group.batch.end();
  group.batch(() => {
    group.batch(() => group.append(makeCard({ id: 'z' })));
    expect(layouts).toHaveLength(0);
  });
  await settle(group);
  expect(layouts).toHaveLength(1);
});
test('CARD-A06-F11: an exception ends the batch and is rethrown, empty and emptying batches work', async () => {
  const { group, cards } = await make(spec(['a', 'b']));
  expect(() =>
    group.batch(() => {
      cards[0]!.remove();
      throw new Error('boom');
    }),
  ).toThrow('boom');
  await settle(group);
  expect(group.cards()).toEqual([cards[1]]);
  const layouts = record(group, 'war-group-layout');
  group.batch(() => undefined);
  await settle(group);
  expect(layouts).toHaveLength(1);
  group.batch(() => cards[1]!.remove());
  await settle(group);
  expect(
    group.shadowRoot!.querySelector('[part~="empty"]')!.hasAttribute('hidden'),
  ).toBe(false);
});
test('CARD-A06-F11: announcements wait until the batch completes', async () => {
  const { group, cards } = await make(spec(['a', 'b']), {
    'announce-results': '',
  });
  group.batch.begin();
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(live(group)).toBe('');
  group.batch.end();
  await settle(group, ...cards);
  expect(live(group)).toBe('1 of 2 shown');
});

// F12
const emptyOf = (group: WarCardGroup): HTMLElement =>
  group.shadowRoot!.querySelector('[part~="empty"]')!;
test('CARD-A06-F12: the empty state is visible only when no card is visible', async () => {
  const { group, cards } = await make(spec(['a', 'b']));
  expect(emptyOf(group).hidden).toBe(true);
  group.filter = 'zzz';
  await settle(group, ...cards);
  expect(emptyOf(group).hidden).toBe(false);
  expect(emptyOf(group).textContent).toContain('No cards match the filter');
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(emptyOf(group).hidden).toBe(true);
  const none = await make([]);
  expect(emptyOf(none.group).hidden).toBe(false);
  expect(emptyOf(none.group).textContent).toContain('No cards to show');
});
test('CARD-A06-F12: the empty state can be customised with a label or a slot', async () => {
  const { group } = await make([], { 'empty-label': 'Nothing here' });
  expect(emptyOf(group).textContent).toContain('Nothing here');
  const custom = new WarCardGroup();
  custom.innerHTML = '<p slot="empty">No products found</p>';
  document.body.append(custom);
  await settle(custom);
  const slot =
    custom.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="empty"]')!;
  expect(slot.assignedElements()[0]!.textContent).toBe('No products found');
});
test('CARD-A06-F12: actions in the empty state restore the content', async () => {
  const { group, cards } = await make(spec(['a', 'b']), { filter: 'zzz' });
  expect(emptyOf(group).hidden).toBe(false);
  const clear =
    group.shadowRoot!.querySelector<HTMLElement>('[part~="clear"]')!;
  clear.click();
  await settle(group, ...cards);
  expect(group.filter).toBe('');
  expect(emptyOf(group).hidden).toBe(true);
  expect(shown(...cards)).toEqual(['a', 'b']);
  const slotted = new WarCardGroup();
  slotted.setAttribute('filter', 'x');
  const reset = document.createElement('button');
  reset.slot = 'empty';
  reset.addEventListener('click', () => slotted.clearFilter());
  slotted.append(reset);
  document.body.append(slotted);
  await settle(slotted);
  reset.click();
  await settle(slotted);
  expect(slotted.filter).toBe('');
});
test('CARD-A06-F12: the empty state is not shown while loading and a single hidden card still counts as empty', async () => {
  const { group, cards } = await make(spec(['a']), { loading: '' });
  group.filter = 'zzz';
  await settle(group, ...cards);
  expect(emptyOf(group).hidden).toBe(true);
  expect(group.getAttribute('aria-busy')).toBe('true');
  group.loading = false;
  await settle(group, ...cards);
  expect(emptyOf(group).hidden).toBe(false);
});
test('CARD-A06-F12: the empty state is announced and focus moves to the recovery control when focus was inside', async () => {
  const { group, cards } = await make(spec(['a', 'b'], { interactive: '' }));
  cards[0]!.focus();
  group.filter = 'zzz';
  await settle(group, ...cards);
  expect(live(group)).toBe('No cards match the filter');
  expect(group.shadowRoot!.activeElement).toBe(
    group.shadowRoot!.querySelector('[part~="clear"]'),
  );
  group.clearFilter();
  await settle(group, ...cards);
  const outside = document.createElement('input');
  document.body.append(outside);
  outside.focus();
  group.filter = 'zzz';
  await settle(group, ...cards);
  expect(document.activeElement).toBe(outside);
});

// Hardening
test('CARD-A06-F08: a throwing comparator falls back to the natural order', async () => {
  const { group, cards } = await make(spec(['a', 'b', 'c']));
  group.comparator = () => {
    throw new Error('boom');
  };
  await settle(group, ...cards);
  expect(order(group)).toEqual(['a', 'b', 'c']);
  expect(
    sortCards(
      cards,
      () => {
        throw new Error('boom');
      },
      'asc',
    ).map((c) => c.id),
  ).toEqual(['a', 'b', 'c']);
});
test('CARD-A06-F08: a non-function comparator is ignored and not used as a sort key', async () => {
  const { group, cards } = await make(
    ranked([
      ['a', '3'],
      ['b', '1'],
    ]),
  );
  group.comparator = { kind: 'object' } as unknown as never;
  await settle(group, ...cards);
  expect(order(group)).toEqual(['a', 'b']);
  group.sortBy = 'priority';
  await settle(group, ...cards);
  expect(order(group)).toEqual(['b', 'a']);
});
test('CARD-A06-F07: a non-function renderItem falls back to plain text items', async () => {
  const group = await makeVirtual(3);
  group.renderItem = { kind: 'object' } as unknown as never;
  group.items = items(3).slice();
  await settle(group);
  expect(rendered(group)).toEqual(['0', '1', '2']);
  expect(group.shadowRoot!.querySelectorAll('war-card').length).toBe(0);
});
test('CARD-A06-F08: removing sort-by and filter attributes does not throw', async () => {
  const { group, cards } = await make(
    ranked([
      ['a', '3'],
      ['b', '1'],
    ]),
    { 'sort-by': 'priority', filter: 'Card' },
  );
  expect(order(group)).toEqual(['b', 'a']);
  group.removeAttribute('sort-by');
  group.removeAttribute('filter');
  await settle(group, ...cards);
  expect(order(group)).toEqual(['a', 'b']);
  expect(cards.every((card) => card.visible)).toBe(true);
});
test('CARD-A06-F07: items = null with virtual renders an empty list', async () => {
  const group = await makeVirtual(3);
  group.items = null as unknown as unknown[];
  await settle(group);
  expect(rendered(group)).toEqual([]);
  expect(() => group.scrollToIndex(2)).not.toThrow();
});
test('CARD-A06-F10: an oversized stored state is capped at 1000 ids', () => {
  const big = Array.from({ length: 5000 }, (_, i) => `id${i}`);
  const storage = memory();
  storage.setItem('k', JSON.stringify({ v: 1, expanded: big, selected: big }));
  const state = loadState(storage, 'k')!;
  expect(state.expanded).toHaveLength(1000);
  expect(state.selected).toHaveLength(1000);
});
test('CARD-A06-F07: overscan and estimate-size are clamped', async () => {
  const wide = await makeVirtual(5000, { overscan: '100000' });
  expect(rendered(wide).length).toBeLessThanOrEqual(60);
  wide.remove();
  const tiny = await makeVirtual(100, { 'estimate-size': '1' });
  const height =
    tiny.shadowRoot!.querySelector<HTMLElement>('[part~="spacer"]')!.style
      .height;
  expect(height).toBe('800px');
});
