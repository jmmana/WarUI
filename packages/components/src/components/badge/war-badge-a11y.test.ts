import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarBadge, BADGE_KEYMAP } from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  text = '',
): Promise<WarBadge> {
  const badge = new WarBadge();
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  if (text) badge.text = text;
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function part<T extends HTMLElement = HTMLElement>(
  badge: WarBadge,
  name: string,
): T | null {
  return badge.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function cssText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarBadge.styles);
}

function press(badge: WarBadge, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  part(badge, 'base')?.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

// F01 – role and accessible name
test('F01: the computed name comes from the label, else from the visible text', async () => {
  const labelled = await add({ label: '3 unread messages' }, '3');
  expect(labelled.accessibleName).toBe('3 unread messages');
  const plain = await add({}, '7');
  expect(plain.accessibleName).toBe('7');
});

test('F01: the focusable badge has a group role, a name and a linked description', async () => {
  const badge = await add(
    { tooltip: 'Details', placement: 'top-end', label: 'Inbox' },
    '3',
  );
  const base = part(badge, 'base');
  expect(base?.getAttribute('role')).toBe('group');
  expect(base?.getAttribute('aria-label')).toBe('Inbox');
  const ids = base?.getAttribute('aria-describedby')?.split(' ') ?? [];
  expect(ids).toEqual(['description', 'tooltip']);
  for (const id of ids)
    expect(badge.shadowRoot?.getElementById(id)).not.toBeNull();
});

test('F01: the description summarises count, dot and anchor', async () => {
  const count = await add({ placement: 'top-end' }, '5');
  expect(count.describe()).toBe(
    '5; count 5; anchored to the top end corner of its host',
  );
  const dot = await add({ label: 'Online', shape: 'circle' });
  expect(dot.describe()).toBe('Online; dot indicator');
  expect(part(dot, 'description')?.textContent).toBe('dot indicator');
});

test('F01: a missing label is reported in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarBadge.development = true;
  try {
    await add({ shape: 'circle' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs a label'));
  } finally {
    WarBadge.development = false;
  }
});

test('F01: a changing label updates the name', async () => {
  const badge = await add({ label: 'One' }, '1');
  badge.label = 'Two';
  await badge.updateComplete;
  expect(badge.accessibleName).toBe('Two');
});

// F02 – keymap
test('F02: the key map lists every key and is exposed for help screens', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  expect(badge.keymap).toBe(BADGE_KEYMAP);
  expect(badge.keymap.map((item) => item.key)).toEqual(['Enter', ' ', 'Escape']);
  expect(badge.keymap.every((item) => item.description.length > 0)).toBe(true);
});

test('F02: each key runs its action and emits it', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  const actions: string[] = [];
  badge.addEventListener('war-key-action', (event) =>
    actions.push((event as CustomEvent<{ action: string }>).detail.action),
  );
  press(badge, 'Enter');
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  press(badge, 'Escape');
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
  press(badge, ' ');
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  expect(actions).toEqual(['toggle-details', 'dismiss-details', 'toggle-details']);
});

test('F02: browser shortcuts, held keys, IME input and other keys are left alone', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  expect(press(badge, 'Tab').defaultPrevented).toBe(false);
  expect(press(badge, 'Enter', { ctrlKey: true }).defaultPrevented).toBe(false);
  expect(press(badge, 'Enter', { repeat: true }).defaultPrevented).toBe(false);
  expect(press(badge, 'Enter', { isComposing: true }).defaultPrevented).toBe(false);
  expect(press(badge, ' ').defaultPrevented).toBe(true);
  const plain = await add({}, '1');
  expect(press(plain, 'Enter').defaultPrevented).toBe(false);
});

// F03 – focus management
test('F03: focus() lands on the badge itself and the ring is drawn', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  badge.focus();
  expect(badge.shadowRoot?.activeElement).toBe(part(badge, 'base'));
  expect(part(badge, 'base')?.getAttribute('tabindex')).toBe('0');
  expect(cssText()).toContain(':focus-visible');
});

test('F03: a badge without a tooltip is not a tab stop and has no keyboard trap', async () => {
  const badge = await add({}, '1');
  expect(part(badge, 'base')?.hasAttribute('tabindex')).toBe(false);
  const focusable = await add({ tooltip: 'Details' }, '1');
  expect(press(focusable, 'Tab').defaultPrevented).toBe(false);
});

test('F03: removing the tooltip closes it and drops the tab stop', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  badge.focus();
  await badge.updateComplete;
  badge.removeAttribute('tooltip');
  await badge.updateComplete;
  expect(part(badge, 'tooltip')).toBeNull();
  expect(part(badge, 'base')?.hasAttribute('tabindex')).toBe(false);
});

// F04 – announcements
test('F04: key changes are announced in a single polite region', async () => {
  const badge = await add({ announce: '' }, '1');
  expect(badge.shadowRoot?.querySelectorAll('[aria-live]')).toHaveLength(1);
  const messages: string[] = [];
  badge.addEventListener('war-announce', (event) =>
    messages.push((event as CustomEvent<{ message: string }>).detail.message),
  );
  badge.text = '2';
  await badge.updateComplete;
  vi.advanceTimersByTime(200);
  await badge.updateComplete;
  expect(messages).toEqual(['2']);
  expect(part(badge, 'announcer')?.textContent).toBe('2');
  expect(part(badge, 'announcer')?.getAttribute('aria-live')).toBe('polite');
});

test('F04: bursts are grouped into one message', async () => {
  const badge = await add({ announce: '' });
  const messages: string[] = [];
  badge.addEventListener('war-announce', (event) =>
    messages.push((event as CustomEvent<{ message: string }>).detail.message),
  );
  for (const value of ['1', '2', '3', '4']) {
    badge.text = value;
    await badge.updateComplete;
  }
  vi.advanceTimersByTime(200);
  expect(messages).toEqual(['4']);
});

test('F04: verbosity is configurable and off mutes announcements', async () => {
  const verbose = await add({ announce: '', 'announce-level': 'verbose' }, '');
  verbose.text = '5';
  verbose.placement = 'top-end';
  await verbose.updateComplete;
  vi.advanceTimersByTime(200);
  await verbose.updateComplete;
  expect(part(verbose, 'announcer')?.textContent).toBe(
    '5; count 5; anchored to the top end corner of its host',
  );
  const muted = await add({ announce: '', 'announce-level': 'off' });
  muted.text = '9';
  await muted.updateComplete;
  vi.advanceTimersByTime(200);
  await muted.updateComplete;
  expect(part(muted, 'announcer')?.textContent).toBe('');
});

test('F04: nothing is announced without announce or for empty data', async () => {
  const quiet = await add({});
  quiet.text = '3';
  await quiet.updateComplete;
  vi.advanceTimersByTime(200);
  expect(part(quiet, 'announcer')?.textContent).toBe('');
  const empty = await add({ announce: '' }, '');
  empty.placement = 'top-end';
  await empty.updateComplete;
  vi.advanceTimersByTime(200);
  await empty.updateComplete;
  expect(part(empty, 'announcer')?.textContent).toBe('');
});

// F05 – text alternative
test('F05: the text form can be hidden to the eye, visible or absent', async () => {
  const sr = await add({ placement: 'top-end' }, '4');
  expect(part(sr, 'description')?.hasAttribute('hidden')).toBe(true);
  expect(part(sr, 'description')?.textContent).toContain('count 4');
  const visible = await add({ placement: 'top-end', 'text-alternative': 'visible' }, '4');
  expect(part(visible, 'description')?.hasAttribute('hidden')).toBe(false);
  expect(part(visible, 'description')?.textContent).toBe(visible.describe());
  const hidden = await add({ placement: 'top-end', 'text-alternative': 'hidden' }, '4');
  expect(part(hidden, 'description')).toBeNull();
  expect(part(hidden, 'base')?.hasAttribute('aria-describedby')).toBe(false);
});

test('F05: the text matches the visual state and is linked by description', async () => {
  const badge = await add({ status: 'busy' }, '');
  expect(part(badge, 'description')).toBeNull();
  badge.text = '12';
  badge.status = 'online';
  await badge.updateComplete;
  expect(part(badge, 'description')?.textContent).toBe('count 12; status online');
  expect(part(badge, 'base')?.getAttribute('aria-describedby')).toBe('description');
});

// F07 – pointer-free alternatives
test('F07: every pointer action has a labelled keyboard alternative', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  const actions = badge.keyboardAlternatives;
  expect(actions.map((item) => item.pointer)).toEqual(['hover', 'leave']);
  expect(actions.every((item) => item.keys.length > 0 && item.label)).toBe(true);
});

test('F07: the steps of a keyboard action are announced', async () => {
  const badge = await add({ tooltip: 'More info', announce: '' }, '1');
  press(badge, 'Enter');
  await badge.updateComplete;
  vi.advanceTimersByTime(200);
  await badge.updateComplete;
  expect(part(badge, 'announcer')?.textContent).toBe('Details shown: More info');
  press(badge, 'Escape');
  vi.advanceTimersByTime(200);
  await badge.updateComplete;
  expect(part(badge, 'announcer')?.textContent).toBe('Details dismissed');
});

// F08 – tooltips
test('F08: details appear on focus, with the tooltip pattern', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  const tip = part(badge, 'tooltip');
  expect(tip?.getAttribute('role')).toBe('tooltip');
  expect(tip?.hasAttribute('hidden')).toBe(true);
  part(badge, 'base')?.dispatchEvent(new FocusEvent('focus'));
  await badge.updateComplete;
  expect(tip?.hasAttribute('hidden')).toBe(false);
  part(badge, 'base')?.dispatchEvent(new FocusEvent('blur'));
  await badge.updateComplete;
  expect(tip?.hasAttribute('hidden')).toBe(true);
});

test('F08: showOnFocus off requires a key, and Escape dismisses while focused', async () => {
  const badge = await add({ tooltip: 'Details' }, '1');
  badge.showOnFocus = false;
  await badge.updateComplete;
  part(badge, 'base')?.dispatchEvent(new FocusEvent('focus'));
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
  press(badge, 'Enter');
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  press(badge, 'Escape');
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
});

test('F08: details persist while hovered, including over the tooltip itself', async () => {
  const badge = await add({ tooltip: 'Details', 'tooltip-delay': '0' }, '1');
  const base = part(badge, 'base');
  expect(part(badge, 'tooltip')?.parentElement).toBe(base);
  base?.dispatchEvent(new Event('pointerenter'));
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  base?.dispatchEvent(new Event('pointerleave'));
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
});

// F09 – forced colours
test('F09: borders, focus and the tooltip use system colours in forced colours', () => {
  const css = cssText();
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain('Highlight');
  expect(css).toContain('border-color: currentColor');
  expect(css).toContain(":host([forced-preview]) [part='base']");
});

test('F09: categories are distinguishable without colour', async () => {
  const busy = await add({ status: 'busy' });
  const online = await add({ status: 'online' });
  expect(part(busy, 'status')?.textContent).not.toBe(
    part(online, 'status')?.textContent,
  );
  expect(cssText()).toContain("[data-appearance='outlined']");
});

// F10 – motion
test('F10: the system preference is honoured and a manual override exists', async () => {
  const css = cssText();
  expect(css).toContain('prefers-reduced-motion: reduce');
  expect(css).toContain(":host(:not([motion='full']))");
  expect(css).toContain(":host([motion='reduce'])");
  const badge = await add({ motion: 'reduce', pulse: '' }, '1');
  expect(badge.motion).toBe('reduce');
  expect(part(badge, 'base')?.hasAttribute('data-pulse')).toBe(true);
  expect((await add({ motion: 'nope' })).motion).toBe('auto');
});

// F11 – touch and magnification
test('F11: touch targets enlarge the focusable badge without clipping the text', async () => {
  const badge = await add({ tooltip: 'Details', 'touch-targets': '' }, '1');
  expect(badge.hasAttribute('touch-targets')).toBe(true);
  const css = cssText();
  expect(css).toContain(":host([touch-targets]) [part='base'][tabindex]");
  expect(css).toContain('2.75rem');
  expect(css).toContain('var(--war-badge-font)');
  expect(css).toContain('overflow-wrap: anywhere');
});

// F12 – change descriptions
test('F12: the summary lists the changes concisely and on demand', async () => {
  const badge = await add({ status: 'online' }, '3');
  badge.text = '5';
  badge.status = 'busy';
  await badge.updateComplete;
  const summary = badge.describeChanges();
  expect(summary).toContain('status changed from online to busy');
  expect(badge.changeSummary).toBe(summary);
  expect(summary.length).toBeLessThan(200);
});

test('F12: the summary says how much a count changed and is spoken politely', async () => {
  const badge = await add({}, '');
  badge.text = '3';
  await badge.updateComplete;
  badge.describeChanges();
  badge.text = '8';
  await badge.updateComplete;
  expect(badge.describeChanges()).toBe('Changed: count up by 5 from 3 to 8.');
  vi.advanceTimersByTime(200);
  await badge.updateComplete;
  expect(part(badge, 'announcer')?.textContent).toBe(
    'Changed: count up by 5 from 3 to 8.',
  );
});

test('F12: no change and rapid updates are handled', async () => {
  const badge = await add({}, '');
  badge.text = '1';
  await badge.updateComplete;
  badge.describeChanges();
  expect(badge.describeChanges()).toBe('No changes since the last update.');
  for (const value of ['2', '3', '4']) {
    badge.text = value;
    await badge.updateComplete;
  }
  expect(badge.describeChanges()).toBe('Changed: count up by 3 from 1 to 4.');
});
