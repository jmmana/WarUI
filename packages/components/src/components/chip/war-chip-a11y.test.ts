import { afterEach, expect, test, vi } from 'vitest';
import { WarChipGroup } from './war-chip-group.js';
import { CHIP_KEYMAP, WarChip } from './war-chip.js';

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value);
  parent.append(chip);
  await chip.updateComplete;
  return chip;
}

function part<T extends HTMLElement = HTMLElement>(
  chip: WarChip,
  name: string,
): T | null {
  return chip.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function styles(): string {
  const flat = (WarChip.styles as unknown as unknown[]).flat(Infinity);
  return flat.map((sheet) => (sheet as { cssText: string }).cssText).join('\n');
}

function keydown(
  target: HTMLElement,
  key: string,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

const liveText = (): string | undefined =>
  document.querySelector('[data-war-live-region="polite"]')?.textContent ??
  undefined;

afterEach(() => {
  document.body.replaceChildren();
  if (vi.isFakeTimers()) vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// F01 Role and accessible name

test('A05-F01 computes the name from label, aria-label or aria-labelledby', async () => {
  const plain = await add({ label: 'Design', clickable: '' });
  expect(plain.accessibleName).toBe('Design');
  expect(part(plain, 'control')?.hasAttribute('aria-label')).toBe(false);

  const labelled = await add({ label: 'Design', 'aria-label': 'Design topic' });
  expect(labelled.accessibleName).toBe('Design topic');

  const source = document.createElement('span');
  source.id = 'chip-name';
  source.textContent = 'Referenced name';
  document.body.append(source);
  const byId = await add({
    clickable: '',
    label: 'x',
    'aria-label': 'ignored',
    'aria-labelledby': 'chip-name',
  });
  expect(byId.accessibleName).toBe('Referenced name');
  expect(part(byId, 'control')?.getAttribute('aria-label')).toBe(
    'Referenced name',
  );
});

test('A05-F01 describes the purpose and actions in a linked description', async () => {
  const chip = await add({ variant: 'input', label: 'Ada' });
  const control = part(chip, 'control');
  const id = control?.getAttribute('aria-describedby');
  const description = chip.shadowRoot?.getElementById(id ?? 'none');
  expect(description?.textContent).toContain('Input chip.');
  expect(description?.textContent).toContain(
    'Backspace or Delete removes the chip.',
  );
  const external = document.createElement('p');
  external.id = 'chip-help';
  external.textContent = 'Extra help';
  document.body.append(external);
  chip.setAttribute('aria-describedby', 'chip-help');
  await chip.updateComplete;
  expect(chip.accessibleDescription).toContain('Extra help');
});

test('A05-F01 reports a missing name in development and follows label changes', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarChip.development = true;
  try {
    await add({ variant: 'input' });
    expect(warn).toHaveBeenCalledOnce();
    await add({ variant: 'input', 'aria-label': 'Named' });
    expect(warn).toHaveBeenCalledOnce();
  } finally {
    WarChip.development = false;
  }
  const chip = await add({ label: 'One' });
  chip.label = 'Two';
  await chip.updateComplete;
  expect(chip.accessibleName).toBe('Two');
});

// F02 Keyboard map

test('A05-F02 lists the keys that apply to the chip', async () => {
  expect(CHIP_KEYMAP.map((binding) => binding.action)).toEqual([
    'activate',
    'remove',
    'focus',
    'dismiss',
  ]);
  const input = await add({ variant: 'input', label: 'Ada' });
  expect(input.keymap.map((binding) => binding.action)).toEqual(['remove']);
  expect(input.keyHelp).toBe('Backspace or Delete removes the chip.');
  const filter = await add({ variant: 'filter', label: 'Ada' });
  expect(filter.keyHelp).toBe('Enter or Space activates the chip.');
  const plain = await add({ label: 'Ada' });
  expect(plain.keymap).toEqual([]);
});

test('A05-F02 handles mapped keys and reports them', async () => {
  const chip = await add({ variant: 'input', label: 'Ada' });
  const removed = vi.fn();
  const keyed = vi.fn();
  chip.addEventListener('war-remove', removed);
  chip.addEventListener('war-key', keyed);
  const control = part(chip, 'control') as HTMLElement;
  expect(keydown(control, 'Delete').defaultPrevented).toBe(true);
  expect(removed).toHaveBeenCalledOnce();
  expect((keyed.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    key: 'Delete',
    action: 'remove',
    variant: 'input',
  });
});

test('A05-F02 leaves browser shortcuts, held keys and IME input alone', async () => {
  const chip = await add({ variant: 'input', label: 'Ada' });
  const removed = vi.fn();
  chip.addEventListener('war-remove', removed);
  const control = part(chip, 'control') as HTMLElement;
  expect(
    keydown(control, 'Backspace', { ctrlKey: true }).defaultPrevented,
  ).toBe(false);
  keydown(control, 'Backspace', { metaKey: true });
  keydown(control, 'Backspace', { altKey: true });
  keydown(control, 'Backspace', { isComposing: true });
  keydown(control, 'Backspace', { repeat: true });
  keydown(control, 'a');
  expect(removed).not.toHaveBeenCalled();
});

test('A05-F02 reports Enter on an interactive chip and exposes the keys as help text', async () => {
  const chip = await add({ variant: 'filter', label: 'Ada' });
  const keyed = vi.fn();
  chip.addEventListener('war-key', keyed);
  keydown(part(chip, 'control') as HTMLElement, 'Enter');
  expect(
    (keyed.mock.calls[0]?.[0] as CustomEvent<{ action: string }>).detail.action,
  ).toBe('activate');
  expect(chip.describe()).toContain(chip.keyHelp);
});

// F03 Focus management

test('A05-F03 focus() lands on the operable control and skips disabled chips', async () => {
  const chip = await add({ variant: 'filter', label: 'Ada' });
  chip.focus();
  expect(chip.shadowRoot?.activeElement).toBe(part(chip, 'control'));
  const input = await add({ variant: 'input', label: 'Bo' });
  input.focus();
  expect(input.shadowRoot?.activeElement).toBe(part(input, 'remove'));
  const disabled = await add({ variant: 'filter', label: 'No', disabled: '' });
  disabled.focus();
  expect(document.activeElement).not.toBe(disabled);
});

test('A05-F03 hands focus to a neighbour when the focused chip is removed', async () => {
  const group = document.createElement('div');
  document.body.append(group);
  const chips = [] as WarChip[];
  for (const label of ['A', 'B', 'C'])
    chips.push(await add({ variant: 'input', label }, group));
  chips[1]?.addEventListener('war-remove', () => chips[1]?.remove());
  chips[1]?.focus();
  keydown(part(chips[1] as WarChip, 'remove') as HTMLElement, 'Backspace');
  await tick();
  expect(document.activeElement).toBe(chips[2]);
});

test('A05-F03 keeps focus on the chip when removal is cancelled', async () => {
  const chip = await add({ variant: 'input', label: 'A' });
  chip.addEventListener('war-remove', (event) => event.preventDefault());
  chip.focus();
  keydown(part(chip, 'remove') as HTMLElement, 'Delete');
  await tick();
  expect(chip.shadowRoot?.activeElement).toBe(part(chip, 'remove'));
});

test('A05-F03 draws a visible focus ring, also in forced colours, and traps nothing', async () => {
  expect(styles()).toContain("[part='control']:focus-visible");
  expect(styles()).toContain("[part='remove']:focus-visible");
  expect(styles()).toContain("[part='pin']:focus-visible");
  expect(styles()).toContain("[part='menu-button']:focus-visible");
  expect(styles()).toContain("[part='undo']:focus-visible");
  expect(styles()).toMatch(
    /forced-colors: active[\s\S]*outline-color: CanvasText/,
  );
  const chip = await add({ variant: 'input', label: 'A' });
  expect(
    keydown(part(chip, 'control') as HTMLElement, 'Tab').defaultPrevented,
  ).toBe(false);
});

test('A05-F03 removable chip skips disabled neighbours when leaving focus', async () => {
  const group = document.createElement('div');
  document.body.append(group);
  const first = await add({ label: 'A', removable: '' }, group);
  await add({ label: 'B', clickable: '', disabled: '' }, group);
  const third = await add({ label: 'C', clickable: '' }, group);
  first.focus();
  vi.useFakeTimers();
  part(first, 'remove')?.click();
  expect(document.activeElement).toBe(third);
  await vi.advanceTimersByTimeAsync(200);
  expect(first.isConnected).toBe(false);
});

// F04 Announcements

test('A05-F04 announces a selection change through the polite live region', async () => {
  const chip = await add({
    variant: 'filter',
    label: 'Design',
    'announce-level': 'brief',
  });
  vi.useFakeTimers();
  part(chip, 'control')?.click();
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBe('Design selected');
});

test('A05-F04 groups a burst into one message and uses one region', async () => {
  const one = await add({ label: 'One', 'announce-level': 'brief' });
  const two = await add({ label: 'Two', 'announce-level': 'brief' });
  vi.useFakeTimers();
  const messages = vi.fn();
  one.addEventListener('war-announce', messages);
  one.announce('First');
  one.announce('Second');
  one.announce('Second');
  two.announce('Other');
  await vi.advanceTimersByTimeAsync(400);
  expect(messages).toHaveBeenCalledOnce();
  expect(
    (messages.mock.calls[0]?.[0] as CustomEvent<{ message: string }>).detail
      .message,
  ).toBe('First. Second');
  expect(document.querySelectorAll('[data-war-live-region]').length).toBe(1);
});

test('A05-F04 verbosity is configurable; off mutes and empty messages are ignored', async () => {
  const quiet = await add({ label: 'Quiet' });
  vi.useFakeTimers();
  quiet.announce('Hidden');
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBeUndefined();

  const brief = await add({
    label: 'Ada',
    variant: 'input',
    'announce-level': 'brief',
  });
  brief.announce('   ');
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBeUndefined();
  brief.setAttribute('announce-level', 'bogus');
  await brief.updateComplete;
  expect(brief.announceLevel).toBe('off');

  const verbose = await add({
    label: 'Bo',
    variant: 'input',
    'announce-level': 'verbose',
  });
  verbose.addEventListener('war-remove', () => verbose.remove());
  keydown(part(verbose, 'control') as HTMLElement, 'Backspace');
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toContain('Bo removed');
  expect(liveText()).toContain('Input chip.');
});

test('A05-F04 announces a chip that turns invalid', async () => {
  const chip = await add({
    label: 'x',
    variant: 'input',
    'announce-level': 'brief',
  });
  vi.useFakeTimers();
  chip.invalid = true;
  await chip.updateComplete;
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBe('x is invalid');
});

// F05 Data as text alternative

test('A05-F05 renders the full text form, visible or assistive, and links it', async () => {
  const chip = await add({
    variant: 'filter',
    label: 'Design',
    count: '5',
    status: 'active',
    'text-alternative': 'visible',
  });
  const text = part(chip, 'text-alternative') as HTMLElement;
  expect(text.textContent).toBe(chip.describe());
  expect(text.textContent).toContain(
    'Filter chip "Design": not selected, status active, count 5.',
  );
  expect(text.classList.contains('sr-only')).toBe(false);
  expect(part(chip, 'control')?.getAttribute('aria-describedby')).toContain(
    text.id,
  );

  chip.setAttribute('text-alternative', 'assistive');
  await chip.updateComplete;
  expect(
    (part(chip, 'text-alternative') as HTMLElement).classList.contains(
      'sr-only',
    ),
  ).toBe(true);
});

test('A05-F05 can be hidden and always matches the visual state', async () => {
  const chip = await add({
    variant: 'filter',
    label: 'Design',
    'text-alternative': 'visible',
  });
  chip.selected = true;
  chip.count = 7;
  await chip.updateComplete;
  expect(part(chip, 'text-alternative')?.textContent).toContain(
    'selected, count 7',
  );
  chip.textAlternative = 'hidden';
  await chip.updateComplete;
  expect(part(chip, 'text-alternative')).toBeNull();
  expect(chip.describe()).toContain('selected');
  const empty = await add();
  expect(empty.describe()).toBe('Chip.');
});

// F06 Item-level semantics

async function group(): Promise<WarChipGroup> {
  const el = new WarChipGroup();
  el.setAttribute('label', 'Topics');
  for (const label of ['One', 'Two', 'Three']) {
    const chip = new WarChip();
    chip.setAttribute('label', label);
    el.append(chip);
  }
  document.body.append(el);
  await el.updateComplete;
  await tick();
  return el;
}

test('A05-F06 exposes name, value, position and size of every chip', async () => {
  const el = await group();
  expect(
    el.shadowRoot?.querySelector('[part="chips"]')?.getAttribute('role'),
  ).toBe('list');
  const states = el.chips.map((chip) => chip.itemState);
  expect(states.map((state) => state.name)).toEqual(['One', 'Two', 'Three']);
  expect(states.map((state) => state.position)).toEqual([1, 2, 3]);
  expect(states.every((state) => state.size === 3)).toBe(true);
  expect(el.chips[0]?.getAttribute('role')).toBe('listitem');
  expect(el.chips[0]?.getAttribute('aria-posinset')).toBe('1');
  expect(el.chips[0]?.getAttribute('aria-setsize')).toBe('3');
});

test('A05-F06 updates position for dynamic and hidden items and respects own roles', async () => {
  const el = await group();
  const extra = new WarChip();
  extra.setAttribute('label', 'Four');
  extra.setAttribute('role', 'presentation');
  el.append(extra);
  await tick();
  await el.updateComplete;
  expect(el.chips[0]?.itemState.size).toBe(4);
  expect(extra.getAttribute('role')).toBe('presentation');
  el.chips[1]?.remove();
  await tick();
  await el.updateComplete;
  expect(el.chips.map((chip) => chip.itemState.position)).toEqual([1, 2, 3]);
  el.setAttribute('max-visible', '1');
  await el.updateComplete;
  expect(el.chips[2]?.hasAttribute('data-war-overflow')).toBe(true);
  expect(el.chips[2]?.itemState.position).toBe(3);
});

test('A05-F06 states update immediately', async () => {
  const chip = await add({ variant: 'filter', label: 'A' });
  expect(chip.itemState.selected).toBe(false);
  part(chip, 'control')?.click();
  expect(chip.itemState).toMatchObject({ selected: true, role: 'button' });
  await chip.updateComplete;
  expect(part(chip, 'control')?.getAttribute('aria-pressed')).toBe('true');
});

// F07 Pointer-free alternatives

test('A05-F07 every pointer action has a labelled key alternative', async () => {
  const chip = await add({
    variant: 'input',
    label: 'Ada',
    tooltip: 'Details',
  });
  const alternatives = chip.keyboardAlternatives;
  expect(alternatives.map((item) => item.pointerAction)).toEqual([
    'Click the remove button',
    'Hover the chip',
    'Move the pointer away',
  ]);
  expect(alternatives[0]).toMatchObject({
    keys: ['Backspace', 'Delete'],
    label: 'Backspace or Delete removes the chip',
  });
});

test('A05-F07 removes without any pointer and announces the step', async () => {
  const chip = await add({
    variant: 'input',
    label: 'Ada',
    'announce-level': 'brief',
  });
  vi.useFakeTimers();
  const removed = vi.fn();
  chip.addEventListener('war-remove', removed);
  keydown(part(chip, 'remove') as HTMLElement, 'Backspace');
  expect(removed).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBe('Ada removed');
});

test('A05-F07 a cancelled action announces nothing', async () => {
  const chip = await add({
    variant: 'input',
    label: 'Ada',
    'announce-level': 'brief',
  });
  vi.useFakeTimers();
  chip.addEventListener('war-remove', (event) => event.preventDefault());
  keydown(part(chip, 'control') as HTMLElement, 'Delete');
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBeUndefined();
});

// F08 Tooltips

const hidden = (chip: WarChip): boolean | undefined =>
  part(chip, 'tooltip')?.hasAttribute('hidden');

test('A05-F08 shows details on hover and focus using the tooltip pattern', async () => {
  const chip = await add({ label: 'Ada', tooltip: 'Details' });
  const base = part(chip, 'base') as HTMLElement;
  const tip = part(chip, 'tooltip') as HTMLElement;
  expect(tip.getAttribute('role')).toBe('tooltip');
  expect(part(chip, 'control')?.getAttribute('aria-describedby')).toContain(
    tip.id,
  );
  expect(hidden(chip)).toBe(true);
  base.dispatchEvent(new Event('mouseenter'));
  await chip.updateComplete;
  expect(hidden(chip)).toBe(false);
  base.dispatchEvent(new Event('mouseleave'));
  await chip.updateComplete;
  expect(hidden(chip)).toBe(true);
  base.dispatchEvent(new Event('focusin'));
  await chip.updateComplete;
  expect(hidden(chip)).toBe(false);
  expect(part(chip, 'control')?.getAttribute('tabindex')).toBe('0');
});

test('A05-F08 is dismissed with Escape and persists while hovered', async () => {
  const chip = await add({ label: 'Ada', tooltip: 'Details' });
  const base = part(chip, 'base') as HTMLElement;
  base.dispatchEvent(new Event('mouseenter'));
  base.dispatchEvent(new Event('focusin'));
  base.dispatchEvent(new Event('focusout'));
  await chip.updateComplete;
  expect(hidden(chip)).toBe(false);
  const outer = vi.fn();
  document.body.addEventListener('keydown', outer);
  keydown(part(chip, 'control') as HTMLElement, 'Escape');
  await chip.updateComplete;
  expect(hidden(chip)).toBe(true);
  expect(outer).not.toHaveBeenCalled();
  base.dispatchEvent(new Event('mouseleave'));
  base.dispatchEvent(new Event('mouseenter'));
  await chip.updateComplete;
  expect(hidden(chip)).toBe(false);
});

test('A05-F08 honours show-on-focus and show-on-hover and has no tooltip without text', async () => {
  const chip = await add({
    label: 'Ada',
    tooltip: 'Details',
    'show-on-focus': 'false',
  });
  const base = part(chip, 'base') as HTMLElement;
  base.dispatchEvent(new Event('focusin'));
  await chip.updateComplete;
  expect(hidden(chip)).toBe(true);
  const focusOnly = await add({
    label: 'B',
    tooltip: 'T',
    'show-on-hover': 'false',
  });
  part(focusOnly, 'base')?.dispatchEvent(new Event('mouseenter'));
  await focusOnly.updateComplete;
  expect(hidden(focusOnly)).toBe(true);
  const none = await add({ label: 'C' });
  expect(part(none, 'tooltip')).toBeNull();
});

// F09 High contrast and forced colours

test('A05-F09 draws borders, selection, focus and disabled state with system colours', () => {
  const css = styles();
  const forced = css.slice(css.indexOf('@media (forced-colors: active)'));
  expect(forced).toContain('ButtonText');
  expect(forced).toContain('Highlight');
  expect(forced).toContain('GrayText');
  expect(forced).toContain('CanvasText');
});

test('A05-F09 marks selection and category without colour', async () => {
  expect(styles()).toMatch(
    /selected\]:not\(\[variant='filter'\]\)\) \[part='control'\]::before/,
  );
  expect(styles()).toContain("content: '✓'");
  expect(styles()).toContain('border-style: dashed');
  const filter = await add({ variant: 'filter', label: 'A', selected: '' });
  expect(part(filter, 'check')?.hasAttribute('data-hidden')).toBe(false);
  const status = await add({ label: 'A', status: 'failed' });
  expect(part(status, 'status')?.textContent).toBe('✕');
});

// F10 Reduced motion

test('A05-F10 honours the system preference and the manual override', async () => {
  const chip = await add({ label: 'A' });
  expect(chip.motion).toBe('auto');
  const win = window as unknown as { matchMedia: unknown };
  const original = win.matchMedia;
  win.matchMedia = vi.fn(() => ({ matches: true }));
  try {
    expect(chip.isMotionReduced).toBe(true);
    chip.motion = 'full';
    expect(chip.isMotionReduced).toBe(false);
    chip.motion = 'reduce';
    win.matchMedia = vi.fn(() => ({ matches: false }));
    expect(chip.isMotionReduced).toBe(true);
  } finally {
    win.matchMedia = original;
  }
  const css = styles();
  expect(css).toContain('prefers-reduced-motion: reduce');
  expect(css).toContain(":host([motion='reduce'])");
  expect(css).toContain(":host(:not([motion='full']))");
});

test('A05-F10 reflects motion, falls back safely and keeps information as text', async () => {
  const chip = await add({ label: 'A', motion: 'bogus', status: 'warning' });
  expect(chip.motion).toBe('auto');
  chip.motion = 'reduce';
  await chip.updateComplete;
  expect(chip.getAttribute('motion')).toBe('reduce');
  expect(part(chip, 'status')?.textContent).toBe('!');
  expect(styles()).not.toMatch(/@keyframes/);
  expect(styles()).toContain(
    ":host([motion='reduce'][data-removing]) [part='base']",
  );
});

test('A05-F10 motion="reduce" skips removal animation delay', async () => {
  const chip = await add({ label: 'A', removable: '', motion: 'reduce' });
  vi.useFakeTimers();
  part(chip, 'remove')?.click();
  await vi.advanceTimersByTimeAsync(0);
  expect(chip.isConnected).toBe(false);
});

// F11 Touch and magnification

test('A05-F11 keeps targets at 44 px, lets text wrap and sizes in relative units', async () => {
  const css = styles();
  expect(css).toContain('(pointer: coarse)');
  expect(css).toContain(":host([touch-targets]) [part='base']");
  expect(css).toContain('2.75rem');
  expect(css).toMatch(
    /:host\(\[touch-targets\]\) \[part='label'\][\s\S]*white-space: normal/,
  );
  expect(css).not.toMatch(/font-size:\s*\d+px/);
  const chip = await add({
    label: 'A',
    'touch-targets': '',
    variant: 'input',
    size: 'sm',
  });
  expect(chip.touchTargets).toBe(true);
  expect(chip.size).toBe('sm');
  expect(part(chip, 'remove')).not.toBeNull();
});

// F12 Descriptions of change over time

test('A05-F12 summarises what changed, on demand and concisely', async () => {
  const chip = await add({ label: 'Inbox', count: '3' });
  expect(chip.describeChanges({ announce: false })).toBe('No changes.');
  chip.count = 5;
  chip.status = 'warning';
  await chip.updateComplete;
  const summary = chip.describeChanges({ announce: false });
  expect(summary).toBe(
    'Inbox: count rose by 2, from 3 to 5; status changed to warning.',
  );
  expect(chip.changeSummary).toBe(summary);
  expect(chip.describeChanges({ announce: false })).toBe('No changes.');
});

test('A05-F12 lists at most three changes for large updates', async () => {
  const chip = await add({ label: 'A', variant: 'filter', count: '1' });
  chip.label = 'B';
  chip.selected = true;
  chip.count = 9;
  chip.status = 'error';
  chip.invalid = true;
  await chip.updateComplete;
  const summary = chip.describeChanges({ announce: false });
  expect(summary).toContain('and 2 more');
  expect(summary.split(';').length).toBe(4);
});

test('A05-F12 announces the summary politely', async () => {
  const chip = await add({
    label: 'Inbox',
    count: '1',
    'announce-level': 'brief',
  });
  vi.useFakeTimers();
  chip.count = 4;
  await chip.updateComplete;
  chip.describeChanges();
  await vi.advanceTimersByTimeAsync(400);
  expect(liveText()).toBe('Inbox: count rose by 3, from 1 to 4');
  expect(
    document.querySelector('[data-war-live-region]')?.getAttribute('aria-live'),
  ).toBe('polite');
});
