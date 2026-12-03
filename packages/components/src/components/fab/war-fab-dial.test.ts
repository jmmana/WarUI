import { afterEach, expect, test, vi } from 'vitest';
import { radialOffsets, typeaheadIndex } from './fab-dial.js';
import { dialStyles } from './fab-dial-styles.js';
import { WarFab, type WarFabAction } from './war-fab.js';

const ACTIONS: WarFabAction[] = [
  { id: 'mail', label: 'Mail', icon: 'M' },
  { id: 'chat', label: 'Chat', icon: 'C' },
  { id: 'call', label: 'Call', icon: 'T' },
];

async function add(
  attributes: Record<string, string> = {},
  actions: readonly WarFabAction[] | undefined = ACTIONS,
): Promise<WarFab> {
  const fab = new WarFab();
  fab.setAttribute('label', 'Compose');
  fab.setAttribute('icon', '+');
  for (const [name, value] of Object.entries(attributes))
    fab.setAttribute(name, value);
  fab.actions = actions;
  document.body.append(fab);
  await fab.updateComplete;
  return fab;
}

const base = (fab: WarFab) =>
  fab.shadowRoot!.querySelector<HTMLButtonElement>('[part=base]')!;
const buttons = (fab: WarFab) =>
  Array.from(
    fab.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-action]'),
  );
const list = (fab: WarFab) =>
  fab.shadowRoot!.querySelector<HTMLElement>('.list[data-level="0"]')!;
const ids = (fab: WarFab) => buttons(fab).map((b) => b.dataset.id);

async function click(fab: WarFab, el: HTMLElement = base(fab)) {
  el.click();
  await fab.updateComplete;
}

function key(fab: WarFab, name: string, init: KeyboardEventInit = {}) {
  const target = (fab.shadowRoot!.activeElement ?? base(fab)) as HTMLElement;
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

function pointer(target: EventTarget, type: string, pointerType = 'mouse') {
  const event = new MouseEvent(type, {
    bubbles: type !== 'pointerenter' && type !== 'pointerleave',
    composed: true,
  });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  target.dispatchEvent(event);
}

interface Detail {
  id?: string;
  label?: string;
  open?: boolean;
  reason?: string;
}

function events(fab: WarFab, name: string) {
  const seen: CustomEvent<Detail>[] = [];
  fab.addEventListener(name, (event) =>
    seen.push(event as CustomEvent<Detail>),
  );
  return seen;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

// FAB-A02-F01
test('FAB-A02-F01 clicking the FAB opens and closes the dial and exposes the state', async () => {
  const fab = await add();
  const changes = events(fab, 'war-open-change');
  expect(fab.open).toBe(false);
  expect(base(fab).getAttribute('aria-expanded')).toBe('false');
  expect(list(fab).hasAttribute('inert')).toBe(true);
  await click(fab);
  expect(fab.open).toBe(true);
  expect(fab.hasAttribute('open')).toBe(true);
  expect(base(fab).getAttribute('aria-expanded')).toBe('true');
  expect(base(fab).getAttribute('aria-haspopup')).toBe('true');
  expect(base(fab).getAttribute('aria-controls')).toBe(list(fab).id);
  expect(list(fab).hasAttribute('data-open')).toBe(true);
  expect(list(fab).hasAttribute('inert')).toBe(false);
  expect(base(fab).hasAttribute('data-active')).toBe(true);
  await click(fab);
  expect(fab.open).toBe(false);
  expect(changes.map((e) => e.detail)).toEqual([
    { open: true, reason: 'click' },
    { open: false, reason: 'click' },
  ]);
});

test('FAB-A02-F01 a cancelled war-open-change keeps the dial closed', async () => {
  const fab = await add();
  fab.addEventListener('war-open-change', (e) => e.preventDefault());
  await click(fab);
  expect(fab.open).toBe(false);
});

test('FAB-A02-F01 invalid actions are dropped safely and a FAB without actions never toggles', async () => {
  const bad = [
    null,
    42,
    'x',
    {},
    { label: '   ' },
    { label: 'Ok', id: 'a' },
    { label: 'Dup', id: 'a' },
    { label: 'Gone', hidden: true },
  ] as unknown as WarFabAction[];
  const fab = await add({}, bad);
  expect(ids(fab)).toEqual(['a']);
  const none = await add({}, 'nope' as unknown as WarFabAction[]);
  expect(buttons(none)).toHaveLength(0);
  expect(base(none).hasAttribute('aria-expanded')).toBe(false);
  const clicks = events(none, 'war-open-change');
  await click(none);
  expect(none.open).toBe(false);
  expect(clicks).toHaveLength(0);
});

test('FAB-A02-F01 disabled, soft-disabled and loading FABs do not open and rapid clicks end closed', async () => {
  for (const attr of ['disabled', 'soft-disabled', 'loading']) {
    const fab = await add({ [attr]: '' });
    await click(fab);
    expect(fab.open).toBe(false);
  }
  const fab = await add();
  base(fab).click();
  base(fab).click();
  base(fab).click();
  base(fab).click();
  await fab.updateComplete;
  expect(fab.open).toBe(false);
  const open = await add({ open: '', disabled: '' });
  expect(open.isOpen).toBe(false);
  expect(list(open).hasAttribute('data-open')).toBe(false);
});

test('FAB-A02-F01 hover trigger opens on a mouse pointer, ignores touch and survives the following click', async () => {
  const fab = await add({ trigger: 'hover' });
  pointer(fab, 'pointerenter', 'touch');
  await fab.updateComplete;
  expect(fab.open).toBe(false);
  pointer(fab, 'pointerenter');
  await fab.updateComplete;
  expect(fab.open).toBe(true);
  await click(fab);
  expect(fab.open).toBe(true);
  pointer(fab, 'pointerleave');
  await fab.updateComplete;
  expect(fab.open).toBe(false);
  await click(fab);
  expect(fab.open).toBe(true);
});

test('FAB-A02-F01 focus trigger opens when the FAB receives focus and closes when focus leaves', async () => {
  const fab = await add({ trigger: 'focus' });
  const outside = document.createElement('button');
  document.body.append(outside);
  base(fab).focus();
  await fab.updateComplete;
  expect(fab.open).toBe(true);
  await click(fab);
  expect(fab.open).toBe(true);
  fab.dispatchEvent(
    new FocusEvent('focusout', { relatedTarget: outside, bubbles: true }),
  );
  await fab.updateComplete;
  expect(fab.open).toBe(false);
});

test('FAB-A02-F01 selecting an action closes the dial and returns focus to the FAB', async () => {
  const fab = await add({ open: '' });
  const picked = events(fab, 'war-action');
  buttons(fab)[1]!.focus();
  await click(fab, buttons(fab)[1]);
  expect(picked[0]?.detail).toMatchObject({ id: 'chat', label: 'Chat' });
  expect(fab.open).toBe(false);
  expect(fab.shadowRoot!.activeElement).toBe(base(fab));
});

test('FAB-A02-F01 Escape closes the dial, returns focus and a programmatic click does not move focus', async () => {
  const fab = await add();
  await click(fab);
  expect(fab.shadowRoot!.activeElement).toBeNull();
  buttons(fab)[0]!.focus();
  expect(key(fab, 'Escape').defaultPrevented).toBe(true);
  await fab.updateComplete;
  expect(fab.open).toBe(false);
  expect(fab.shadowRoot!.activeElement).toBe(base(fab));
});

test('FAB-A02-F01 a pointer press outside closes the dial but one inside does not', async () => {
  const fab = await add({ open: '' });
  const outside = document.createElement('div');
  document.body.append(outside);
  pointer(base(fab), 'pointerdown');
  await fab.updateComplete;
  expect(fab.open).toBe(true);
  pointer(outside, 'pointerdown');
  await fab.updateComplete;
  expect(fab.open).toBe(false);
});

// FAB-A02-F02
test('FAB-A02-F02 expands up by default and accepts every direction', async () => {
  const fab = await add({ open: '' });
  expect(fab.dialDirection).toBe('up');
  expect(list(fab).dataset.direction).toBe('up');
  for (const dir of ['down', 'left', 'right']) {
    fab.setAttribute('dial-direction', dir);
    await fab.updateComplete;
    expect(list(fab).dataset.direction).toBe(dir);
  }
});

test('FAB-A02-F02 invalid directions fall back to up', async () => {
  const fab = await add({ 'dial-direction': 'diagonal' });
  expect(fab.dialDirection).toBe('up');
  expect(list(fab).dataset.direction).toBe('up');
});

test('FAB-A02-F02 start and end follow the writing direction', async () => {
  const fab = await add({ 'dial-direction': 'start' });
  expect(list(fab).dataset.direction).toBe('left');
  fab.style.direction = 'rtl';
  fab.requestUpdate();
  await fab.updateComplete;
  expect(list(fab).dataset.direction).toBe('right');
  fab.setAttribute('dial-direction', 'end');
  await fab.updateComplete;
  expect(list(fab).dataset.direction).toBe('left');
});

test('FAB-A02-F02 auto picks the side with more room', async () => {
  const fab = await add({ 'dial-direction': 'auto' });
  const rect = (top: number, bottom: number) =>
    vi
      .spyOn(fab, 'getBoundingClientRect')
      .mockReturnValue({ top, bottom } as DOMRect);
  vi.stubGlobal('innerHeight', 600);
  rect(20, 76);
  fab.open = true;
  await fab.updateComplete;
  expect(list(fab).dataset.direction).toBe('down');
  fab.open = false;
  await fab.updateComplete;
  rect(500, 556);
  fab.open = true;
  await fab.updateComplete;
  expect(list(fab).dataset.direction).toBe('up');
});

test('FAB-A02-F02 arrow keys move along the expansion axis', async () => {
  const fab = await add({ open: '', 'dial-direction': 'down' });
  base(fab).focus();
  key(fab, 'ArrowDown');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
  key(fab, 'ArrowDown');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[1]);
  key(fab, 'ArrowUp');
  key(fab, 'ArrowUp');
  expect(fab.shadowRoot!.activeElement).toBe(base(fab));
});

// FAB-A02-F03
test('FAB-A02-F03 shows a decorative label beside each action while the accessible name stays the label', async () => {
  const fab = await add({ open: '' });
  const labels = Array.from(
    fab.shadowRoot!.querySelectorAll('[part=action-label]'),
  );
  expect(labels.map((l) => l.textContent?.trim())).toEqual([
    'Mail',
    'Chat',
    'Call',
  ]);
  expect(labels[0]?.getAttribute('aria-hidden')).toBe('true');
  expect(labels[0]?.getAttribute('dir')).toBe('auto');
  expect(buttons(fab)[0]?.getAttribute('aria-label')).toBe('Mail');
  expect(buttons(fab)[0]?.textContent?.trim()).toBe('M');
});

test('FAB-A02-F03 show-labels supports hover and none', async () => {
  const fab = await add({ open: '', 'show-labels': 'hover' });
  expect(list(fab).dataset.labels).toBe('hover');
  expect(fab.shadowRoot!.querySelectorAll('[part=action-label]')).toHaveLength(
    3,
  );
  for (const value of ['none', 'false']) {
    fab.setAttribute('show-labels', value);
    await fab.updateComplete;
    expect(
      fab.shadowRoot!.querySelectorAll('[part=action-label]'),
    ).toHaveLength(0);
  }
  fab.setAttribute('show-labels', '');
  await fab.updateComplete;
  expect(list(fab).dataset.labels).toBe('always');
  fab.setAttribute('show-labels', 'bogus');
  await fab.updateComplete;
  expect(list(fab).dataset.labels).toBe('always');
});

test('FAB-A02-F03 long and right-to-left text is kept whole in the label and name', async () => {
  const long = 'Send a very long message to the whole team'.repeat(3);
  const fab = await add({ open: '' }, [
    { id: 'a', label: long },
    { id: 'b', label: 'שלום' },
  ]);
  const labels = fab.shadowRoot!.querySelectorAll('[part=action-label]');
  expect(labels[0]?.textContent?.trim()).toBe(long);
  expect(buttons(fab)[1]?.getAttribute('aria-label')).toBe('שלום');
  expect(buttons(fab)[1]?.textContent?.trim()).toBe('ש');
});

// FAB-A02-F04
test('FAB-A02-F04 actions animate in sequence with the stagger delay', async () => {
  const fab = await add({ open: '', stagger: '75' });
  const delays = Array.from(list(fab).children).map((item) =>
    (item as HTMLElement).style.getPropertyValue('--war-fab-delay'),
  );
  expect(delays).toEqual(['0ms', '75ms', '150ms']);
});

test('FAB-A02-F04 the stagger defaults to 40ms and is clamped to 0 through 500ms', async () => {
  const delay = (fab: WarFab) =>
    (list(fab).children[1] as HTMLElement).style.getPropertyValue(
      '--war-fab-delay',
    );
  expect(delay(await add({ open: '' }))).toBe('40ms');
  expect(delay(await add({ open: '', stagger: '-5' }))).toBe('0ms');
  expect(delay(await add({ open: '', stagger: '99999' }))).toBe('500ms');
  expect(delay(await add({ open: '', stagger: 'abc' }))).toBe('40ms');
});

test('FAB-A02-F04 reduced motion makes the actions appear instantly', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
  const fab = await add({ open: '', stagger: '200' });
  const delays = Array.from(list(fab).children).map((item) =>
    (item as HTMLElement).style.getPropertyValue('--war-fab-delay'),
  );
  expect(delays).toEqual(['0ms', '0ms', '0ms']);
});

test('FAB-A02-F04 many actions are capped at 24 per level', async () => {
  const many = Array.from({ length: 40 }, (_, i) => ({
    id: `a${i}`,
    label: `A${i}`,
  }));
  const fab = await add({ open: '' }, many);
  expect(buttons(fab)).toHaveLength(24);
});

// FAB-A02-F05
test('FAB-A02-F05 the backdrop shows only while open, is hidden from assistive tech and closes the dial', async () => {
  const fab = await add({ backdrop: '' });
  const query = () =>
    fab.shadowRoot!.querySelector<HTMLElement>('[part=backdrop]');
  expect(query()).toBeNull();
  await click(fab);
  expect(query()?.getAttribute('aria-hidden')).toBe('true');
  const changes = events(fab, 'war-open-change');
  query()!.click();
  await fab.updateComplete;
  expect(fab.open).toBe(false);
  expect(changes[0]?.detail).toEqual({ open: false, reason: 'backdrop' });
  expect(query()).toBeNull();
});

test('FAB-A02-F05 there is no backdrop unless requested and a cancelled close keeps it', async () => {
  const plain = await add({ open: '' });
  expect(plain.shadowRoot!.querySelector('[part=backdrop]')).toBeNull();
  const fab = await add({ open: '', backdrop: '' });
  fab.addEventListener('war-open-change', (e) => e.preventDefault());
  fab.shadowRoot!.querySelector<HTMLElement>('[part=backdrop]')!.click();
  await fab.updateComplete;
  expect(fab.open).toBe(true);
});

test('FAB-A02-F05 the backdrop colour is a token and the open FAB is raised above the page', () => {
  const css = dialStyles.cssText;
  expect(css).toMatch(/var\(\s*--war-fab-backdrop,/);
  expect(css).toContain('--war-fab-z-index');
});

// FAB-A02-F06
const NESTED: WarFabAction[] = [
  {
    id: 'share',
    label: 'Share',
    children: [
      { id: 'link', label: 'Link' },
      {
        id: 'social',
        label: 'Social',
        children: [
          {
            id: 'x1',
            label: 'One',
            children: [{ id: 'deep', label: 'Too deep' }],
          },
          { id: 'x2', label: 'Two' },
        ],
      },
    ],
  },
  { id: 'save', label: 'Save' },
];

test('FAB-A02-F06 an action with children expands a nested group instead of firing war-action', async () => {
  const fab = await add({ open: '' }, NESTED);
  const picked = events(fab, 'war-action');
  const share = buttons(fab)[0]!;
  expect(share.getAttribute('aria-haspopup')).toBe('true');
  expect(share.getAttribute('aria-expanded')).toBe('false');
  await click(fab, share);
  expect(share.getAttribute('aria-expanded')).toBe('true');
  expect(ids(fab)).toEqual(['share', 'link', 'social', 'save']);
  expect(picked).toHaveLength(0);
  await click(fab, share);
  expect(ids(fab)).toEqual(['share', 'save']);
});

test('FAB-A02-F06 nesting stops at three levels and closing the dial collapses the groups', async () => {
  const fab = await add({ open: '' }, NESTED);
  await click(fab, buttons(fab)[0]);
  await click(fab, buttons(fab)[2]);
  expect(ids(fab)).toEqual(['share', 'link', 'social', 'x1', 'x2', 'save']);
  expect(
    buttons(fab)
      .find((b) => b.dataset.id === 'x1')
      ?.hasAttribute('aria-haspopup'),
  ).toBe(false);
  fab.open = false;
  await fab.updateComplete;
  fab.open = true;
  await fab.updateComplete;
  expect(ids(fab)).toEqual(['share', 'save']);
});

test('FAB-A02-F06 keyboard opens a group onto its first child and ArrowLeft or Escape goes back to the parent', async () => {
  const fab = await add({ open: '' }, NESTED);
  buttons(fab)[0]!.focus();
  key(fab, 'ArrowRight');
  await fab.updateComplete;
  expect((fab.shadowRoot!.activeElement as HTMLElement).dataset.id).toBe(
    'link',
  );
  key(fab, 'ArrowLeft');
  await fab.updateComplete;
  expect((fab.shadowRoot!.activeElement as HTMLElement).dataset.id).toBe(
    'share',
  );
  expect(ids(fab)).toEqual(['share', 'save']);
  key(fab, 'ArrowRight');
  await fab.updateComplete;
  key(fab, 'Escape');
  await fab.updateComplete;
  expect(fab.open).toBe(true);
  expect((fab.shadowRoot!.activeElement as HTMLElement).dataset.id).toBe(
    'share',
  );
  expect(ids(fab)).toEqual(['share', 'save']);
});

test('FAB-A02-F06 choosing a leaf inside a group fires war-action with that action and closes the dial', async () => {
  const fab = await add({ open: '' }, NESTED);
  const picked = events(fab, 'war-action');
  await click(fab, buttons(fab)[0]);
  await click(fab, buttons(fab)[1]);
  expect(picked[0]?.detail.id).toBe('link');
  expect(fab.open).toBe(false);
});

// FAB-A02-F07
test('FAB-A02-F07 radialOffsets places actions on an arc around the FAB', () => {
  expect(radialOffsets(3, 0, 180, 100)).toEqual([
    { x: -100, y: 0 },
    { x: 0, y: -100 },
    { x: 100, y: 0 },
  ]);
  expect(radialOffsets(1, 90, 90, 50)).toEqual([{ x: 50, y: 0 }]);
  expect(radialOffsets(0, 0, 90)).toEqual([]);
  const circle = radialOffsets(4, 0, 360, 100);
  expect(circle.map((p) => [p.x, p.y])).toEqual([
    [0, -100],
    [100, 0],
    [0, 100],
    [-100, 0],
  ]);
});

test('FAB-A02-F07 layout="radial" positions each action with its own offset', async () => {
  const fab = await add({
    open: '',
    layout: 'radial',
    arc: '180',
    radius: '100',
  });
  expect(list(fab).dataset.layout).toBe('radial');
  const items = Array.from(list(fab).children) as HTMLElement[];
  expect(items.map((i) => i.style.getPropertyValue('--war-fab-dx'))).toEqual([
    '-100px',
    '0px',
    '100px',
  ]);
  expect(items.map((i) => i.style.getPropertyValue('--war-fab-dy'))).toEqual([
    '0px',
    '-100px',
    '0px',
  ]);
});

test('FAB-A02-F07 angle, arc and radius are configurable and clamped, invalid values fall back', async () => {
  const dx = (fab: WarFab) =>
    (list(fab).children[0] as HTMLElement).style.getPropertyValue(
      '--war-fab-dx',
    );
  const down = await add(
    {
      open: '',
      layout: 'radial',
      'dial-direction': 'down',
      arc: '0',
      radius: '100',
    },
    [{ id: 'a', label: 'A' }],
  );
  expect(list(down).dataset.direction).toBe('down');
  expect(
    (list(down).children[0] as HTMLElement).style.getPropertyValue(
      '--war-fab-dy',
    ),
  ).toBe('100px');
  const huge = await add(
    { open: '', layout: 'radial', radius: '9999', angle: '90' },
    [{ id: 'a', label: 'A' }],
  );
  expect(dx(huge)).toBe('240px');
  const bad = await add({
    open: '',
    layout: 'radial',
    radius: 'x',
    angle: 'y',
    arc: 'z',
  });
  expect(dx(bad)).not.toBe('NaNpx');
  const wrong = await add({ open: '', layout: 'spiral' });
  expect(wrong.layout).toBe('linear');
});

test('FAB-A02-F07 radial actions are reachable with arrow keys in reading order', async () => {
  const fab = await add({ open: '', layout: 'radial' });
  base(fab).focus();
  key(fab, 'ArrowRight');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
  key(fab, 'ArrowRight');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[1]);
  key(fab, 'ArrowLeft');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
});

// FAB-A02-F08
test('FAB-A02-F08 action badges are decorative, formatted like the FAB badge and described by badgeLabel', async () => {
  const fab = await add({ open: '' }, [
    { id: 'a', label: 'Inbox', badge: 120, badgeLabel: '120 unread' },
    { id: 'b', label: 'Chat', badge: 'dot' },
    { id: 'c', label: 'Call', badge: 'many' },
    { id: 'd', label: 'Mail', badge: 7 },
  ]);
  const badges = Array.from(
    fab.shadowRoot!.querySelectorAll('[part=action-badge]'),
  );
  expect(badges.map((b) => b.textContent?.trim())).toEqual(['99+', '', '7']);
  expect(badges[0]?.getAttribute('aria-hidden')).toBe('true');
  expect(badges[1]?.hasAttribute('data-dot')).toBe(true);
  const first = buttons(fab)[0]!;
  expect(first.getAttribute('aria-label')).toBe('Inbox');
  const described = fab.shadowRoot!.getElementById(
    first.getAttribute('aria-describedby')!,
  );
  expect(described?.textContent?.trim()).toBe('120 unread');
});

test('FAB-A02-F08 action tooltips are tooltips linked to the button and rendered as plain text', async () => {
  const fab = await add({ open: '' }, [
    { id: 'a', label: 'Mail', tooltip: '<b>Open</b> mail' },
  ]);
  const tip = fab.shadowRoot!.querySelector('[part=action-tooltip]')!;
  expect(tip.getAttribute('role')).toBe('tooltip');
  expect(tip.textContent?.trim()).toBe('<b>Open</b> mail');
  expect(tip.querySelector('b')).toBeNull();
  expect(buttons(fab)[0]?.getAttribute('aria-describedby')).toBe(tip.id);
});

test('FAB-A02-F08 actions without badge or tooltip render neither', async () => {
  const fab = await add({ open: '' });
  expect(fab.shadowRoot!.querySelector('[part=action-badge]')).toBeNull();
  expect(fab.shadowRoot!.querySelector('[part=action-tooltip]')).toBeNull();
  expect(buttons(fab)[0]?.hasAttribute('aria-describedby')).toBe(false);
});

// FAB-A02-F09
test('FAB-A02-F09 a disabled action stays in the layout, is announced as disabled and does not fire', async () => {
  const fab = await add({ open: '' }, [
    { id: 'a', label: 'Mail', disabled: true, reason: 'Sign in first' },
    { id: 'b', label: 'Chat' },
  ]);
  const picked = events(fab, 'war-action');
  const first = buttons(fab)[0]!;
  expect(first.getAttribute('aria-disabled')).toBe('true');
  expect(first.hasAttribute('disabled')).toBe(false);
  expect(
    fab
      .shadowRoot!.getElementById(first.getAttribute('aria-describedby')!)
      ?.textContent?.trim(),
  ).toBe('Sign in first');
  first.focus();
  expect(fab.shadowRoot!.activeElement).toBe(first);
  await click(fab, first);
  expect(picked).toHaveLength(0);
  expect(fab.open).toBe(true);
});

test('FAB-A02-F09 hidden actions leave no gap and disabled-only dials still open and focus', async () => {
  const fab = await add({ open: '' }, [
    { id: 'a', label: 'A', hidden: true },
    { id: 'b', label: 'B', disabled: true },
    { id: 'c', label: 'C', disabled: true },
  ]);
  expect(ids(fab)).toEqual(['b', 'c']);
  expect(
    (list(fab).children[1] as HTMLElement).style.getPropertyValue(
      '--war-fab-delay',
    ),
  ).toBe('40ms');
  base(fab).focus();
  key(fab, 'ArrowUp');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
  const none = await add({}, [{ id: 'a', label: 'A', hidden: true }]);
  await click(none);
  expect(none.open).toBe(false);
});

test('FAB-A02-F09 a disabled action in a group cannot expand and disabled shortcuts do nothing', async () => {
  const fab = await add({ open: '' }, [
    {
      id: 'g',
      label: 'Group',
      disabled: true,
      children: [{ id: 'k', label: 'Kid' }],
    },
    { id: 'x', label: 'Exit', disabled: true, shortcut: 'x' },
  ]);
  const picked = events(fab, 'war-action');
  await click(fab, buttons(fab)[0]);
  expect(ids(fab)).toEqual(['g', 'x']);
  base(fab).focus();
  key(fab, 'x');
  expect(picked).toHaveLength(0);
  expect(fab.open).toBe(true);
});

// FAB-A02-F10
test('FAB-A02-F10 the dial closes after an action by default and close-on-select="false" keeps it open', async () => {
  const fab = await add({ open: '', 'close-on-select': 'false' });
  const picked = events(fab, 'war-action');
  await click(fab, buttons(fab)[0]);
  await click(fab, buttons(fab)[1]);
  expect(fab.open).toBe(true);
  expect(picked.map((e) => e.detail.id)).toEqual(['mail', 'chat']);
  fab.removeAttribute('close-on-select');
  fab.closeOnSelect = true;
  await click(fab, buttons(fab)[0]);
  expect(fab.open).toBe(false);
});

test('FAB-A02-F10 each action can override the dial rule', async () => {
  const fab = await add({ open: '' }, [
    { id: 'keep', label: 'Keep', closeOnSelect: false },
    { id: 'go', label: 'Go' },
  ]);
  await click(fab, buttons(fab)[0]);
  expect(fab.open).toBe(true);
  fab.setAttribute('close-on-select', 'false');
  fab.actions = [{ id: 'close', label: 'Close', closeOnSelect: true }];
  await fab.updateComplete;
  await click(fab, buttons(fab)[0]);
  expect(fab.open).toBe(false);
});

test('FAB-A02-F10 cancelling war-action keeps the dial open for async work and disabled actions never close it', async () => {
  const fab = await add({ open: '' }, [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B', disabled: true },
  ]);
  fab.addEventListener('war-action', (e) => e.preventDefault());
  await click(fab, buttons(fab)[0]);
  expect(fab.open).toBe(true);
  await click(fab, buttons(fab)[1]);
  expect(fab.open).toBe(true);
  fab.hide();
  await fab.updateComplete;
  expect(fab.open).toBe(false);
});

// FAB-A02-F11
test('FAB-A02-F11 a controlled dial only requests changes and follows the host', async () => {
  const fab = await add({ controlled: '' });
  const changes = events(fab, 'war-open-change');
  await click(fab);
  expect(fab.open).toBe(false);
  expect(changes.map((e) => e.detail)).toEqual([
    { open: true, reason: 'click' },
  ]);
  fab.open = true;
  await fab.updateComplete;
  expect(list(fab).hasAttribute('data-open')).toBe(true);
  expect(changes).toHaveLength(1);
  await click(fab);
  expect(fab.open).toBe(true);
  expect(changes.at(-1)?.detail).toEqual({ open: false, reason: 'click' });
});

test('FAB-A02-F11 controlled escape, backdrop and outside presses request closing without looping', async () => {
  const fab = await add({ controlled: '', open: '', backdrop: '' });
  const changes = events(fab, 'war-open-change');
  buttons(fab)[0]!.focus();
  key(fab, 'Escape');
  fab.shadowRoot!.querySelector<HTMLElement>('[part=backdrop]')!.click();
  pointer(document.body, 'pointerdown');
  await fab.updateComplete;
  expect(changes.map((e) => e.detail.reason)).toEqual([
    'escape',
    'backdrop',
    'outside',
  ]);
  expect(fab.open).toBe(true);
});

test('FAB-A02-F11 setting open from the host or show()/hide() never fires war-open-change', async () => {
  const fab = await add();
  const changes = events(fab, 'war-open-change');
  fab.open = true;
  await fab.updateComplete;
  fab.hide();
  await fab.updateComplete;
  fab.show();
  await fab.updateComplete;
  expect(fab.open).toBe(true);
  expect(changes).toHaveLength(0);
});

test('FAB-A02-F11 an initial open attribute renders open and a rejected request leaves it as is', async () => {
  const fab = await add({ open: '' });
  expect(base(fab).getAttribute('aria-expanded')).toBe('true');
  fab.addEventListener('war-open-change', (e) => e.preventDefault());
  await click(fab);
  expect(fab.open).toBe(true);
});

// FAB-A02-F12
test('FAB-A02-F12 menu mode exposes a menu of menuitems opened by the FAB', async () => {
  const fab = await add({ menu: '', open: '' });
  expect(list(fab).getAttribute('role')).toBe('menu');
  expect(list(fab).getAttribute('aria-label')).toBe('Compose');
  expect(buttons(fab).map((b) => b.getAttribute('role'))).toEqual([
    'menuitem',
    'menuitem',
    'menuitem',
  ]);
  expect(buttons(fab).every((b) => b.getAttribute('tabindex') === '-1')).toBe(
    true,
  );
  expect(base(fab).getAttribute('aria-haspopup')).toBe('menu');
  const plain = await add({ open: '' });
  expect(list(plain).getAttribute('role')).toBe('group');
  expect(buttons(plain)[0]?.hasAttribute('role')).toBe(false);
});

test('FAB-A02-F12 menu groups use aria-haspopup="menu" and nested lists are menus', async () => {
  const fab = await add({ menu: '', open: '' }, NESTED);
  expect(buttons(fab)[0]?.getAttribute('aria-haspopup')).toBe('menu');
  await click(fab, buttons(fab)[0]);
  const sub = fab.shadowRoot!.querySelector('.list[data-level="1"]')!;
  expect(sub.getAttribute('role')).toBe('menu');
  expect(sub.getAttribute('aria-label')).toBe('Share');
});

test('FAB-A02-F12 arrow keys wrap, Home and End jump and Enter on the FAB focuses the first item', async () => {
  const fab = await add({ menu: '' });
  base(fab).focus();
  key(fab, 'Enter');
  await click(fab);
  expect(fab.open).toBe(true);
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
  key(fab, 'ArrowUp');
  key(fab, 'ArrowUp');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[2]);
  key(fab, 'ArrowUp');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
  key(fab, 'End');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[2]);
  key(fab, 'Home');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
});

test('FAB-A02-F12 an arrow key on the closed FAB opens the dial onto the first item', async () => {
  const fab = await add({ menu: '' });
  base(fab).focus();
  expect(key(fab, 'ArrowUp').defaultPrevented).toBe(true);
  await fab.updateComplete;
  expect(fab.open).toBe(true);
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
});

test('FAB-A02-F12 typeahead focuses the next matching label and resets after a pause', async () => {
  vi.useFakeTimers();
  const fab = await add({ menu: '', open: '' }, [
    { id: 'a', label: 'Mail' },
    { id: 'b', label: 'Message' },
    { id: 'c', label: 'Call' },
  ]);
  buttons(fab)[0]!.focus();
  key(fab, 'c');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[2]);
  vi.advanceTimersByTime(600);
  key(fab, 'm');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[0]);
  key(fab, 'e');
  expect(fab.shadowRoot!.activeElement).toBe(buttons(fab)[1]);
});

test('FAB-A02-F12 typeaheadIndex searches forward with wrap-around', () => {
  const labels = ['Mail', 'Message', 'Call'];
  expect(typeaheadIndex(labels, 'm', 0)).toBe(1);
  expect(typeaheadIndex(labels, 'm', 1)).toBe(0);
  expect(typeaheadIndex(labels, 'me', 0)).toBe(1);
  expect(typeaheadIndex(labels, 'z', 0)).toBe(-1);
  expect(typeaheadIndex(labels, '', 0)).toBe(-1);
});

test('FAB-A02-F12 a shortcut runs its action while the dial is open and is announced with aria-keyshortcuts', async () => {
  const fab = await add({ open: '' }, [
    { id: 'n', label: 'New', shortcut: 'N' },
    { id: 'bad', label: 'Bad', shortcut: 'ab' },
  ]);
  expect(buttons(fab)[0]?.getAttribute('aria-keyshortcuts')).toBe('n');
  expect(buttons(fab)[1]?.hasAttribute('aria-keyshortcuts')).toBe(false);
  const picked = events(fab, 'war-action');
  base(fab).focus();
  expect(key(fab, 'N').defaultPrevented).toBe(true);
  expect(picked[0]?.detail.id).toBe('n');
  await fab.updateComplete;
  expect(fab.open).toBe(false);
  key(fab, 'n');
  expect(picked).toHaveLength(1);
});
