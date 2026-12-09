import { afterEach, expect, test, vi } from 'vitest';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import {
  WarButtonGroup,
  buildPagerItems,
  detectShortcutConflicts,
  evaluateToolbarGroups,
  findTypeaheadMatch,
  normalizeOptions,
  parseShortcutCombo,
  readPersistedChoice,
  resolveDateRange,
  type StorageLike,
  type WarButtonGroupOption,
} from './exports.js';

function button(text: string, attrs: Record<string, string> = {}): WarButton {
  const el = document.createElement('war-button') as WarButton;
  el.textContent = text;
  for (const [name, value] of Object.entries(attrs)) {
    el.setAttribute(name, value);
  }
  return el;
}

const kids = (group: WarButtonGroup): WarButton[] => [
  ...group.querySelectorAll<WarButton>(':scope > war-button'),
];

const part = (group: WarButtonGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;

const base = (el: WarButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;

async function settle(group: WarButtonGroup): Promise<void> {
  await group.updateComplete;
  for (const child of kids(group)) await child.updateComplete;
  await group.updateComplete;
}

async function make(
  props: Partial<WarButtonGroup> = {},
  attrs: Record<string, string> = {},
  children: WarButton[] = [],
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Toolbar');
  for (const [name, value] of Object.entries(attrs)) {
    group.setAttribute(name, value);
  }
  Object.assign(group, props);
  if (children.length > 0) group.append(...children);
  document.body.append(group);
  await settle(group);
  return group;
}

function record<T = Record<string, unknown>>(
  group: WarButtonGroup,
  eventName: string,
): CustomEvent<T>[] {
  const list: CustomEvent<T>[] = [];
  const fullName = eventName.startsWith('war-') ? eventName : `war-${eventName}`;
  group.addEventListener(fullName, (event) => {
    list.push(event as CustomEvent<T>);
  });
  return list;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  sessionStorage.clear();
  WarButtonGroup.development = false;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// ---- F01: Text formatting toolbar ----

test('BUTTO-A04-F01 pattern="format" renders bold, italic and underline toggles with shortcuts', async () => {
  const group = await make({ pattern: 'format' });
  expect(group.mode).toBe('multiple');
  expect(kids(group).map((b) => b.getAttribute('value'))).toEqual([
    'bold',
    'italic',
    'underline',
  ]);
  expect(kids(group).map((b) => b.getAttribute('shortcut'))).toEqual([
    'Mod+B',
    'Mod+I',
    'Mod+U',
  ]);

  kids(group)[0]!.click();
  await settle(group);
  expect(group.selectedValues).toEqual(['bold']);

  group.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'i', ctrlKey: true, bubbles: true }),
  );
  await settle(group);
  expect(group.selectedValues).toEqual(['bold', 'italic']);
});

test('BUTTO-A04-F01 supports mixed state and resolves mixed to selected on click', async () => {
  const group = await make({
    pattern: 'format',
    value: 'bold',
    mixedValues: ['italic'],
  });
  const italicBtn = kids(group)[1]!;
  expect(italicBtn.getAttribute('aria-pressed')).toBe('mixed');
  expect(base(italicBtn).getAttribute('aria-pressed')).toBe('mixed');

  italicBtn.click();
  await settle(group);
  expect(group.selectedValues).toEqual(['bold', 'italic']);
  expect(italicBtn.hasAttribute('data-war-group-mixed')).toBe(false);
  expect(base(italicBtn).getAttribute('aria-pressed')).toBe('true');
});

test('BUTTO-A04-F01 preserves custom slotted formatting buttons when provided', async () => {
  const group = await make(
    { pattern: 'format' },
    {},
    [
      button('Strong', { value: 'strong', shortcut: 'Mod+B' }),
      button('Emphasis', { value: 'em', shortcut: 'Mod+I' }),
    ],
  );
  expect(kids(group).map((b) => b.textContent)).toEqual(['Strong', 'Emphasis']);
});

// ---- F02: Alignment and view switchers ----

test('BUTTO-A04-F02 pattern="segmented" exposes selected value in single mode and handles none/RTL/narrow', async () => {
  const group = await make({ pattern: 'segmented' }, { dir: 'rtl' });
  expect(group.mode).toBe('single');
  expect(group.selectedValues).toEqual([]);
  expect(group.value).toBeUndefined();

  kids(group)[1]!.click();
  await settle(group);
  expect(group.value).toBe('grid');
  expect(group.selectedValues).toEqual(['grid']);

  // Narrow responsive trigger works cleanly.
  group.responsive = 'wrap';
  group.breakpoint = 500;
  vi.spyOn(group, 'getBoundingClientRect').mockReturnValue({
    width: 320,
  } as DOMRect);
  window.dispatchEvent(new Event('resize'));
  await settle(group);
  expect(part(group, 'group')?.hasAttribute('data-wrap')).toBe(true);
});

// ---- F03: Pagination-style group ----

test('BUTTO-A04-F03 pattern="pager" handles first page, last page, many pages and invalid inputs', async () => {
  const events = buildPagerItems(1, 1, 1, {
    pagerPrevious: 'Prev',
    pagerNext: 'Next',
    pagerPage: (p, c) => `Page ${p} of ${c}`,
  });
  expect(events[0]!.disabled).toBe(true);
  expect(events.at(-1)!.disabled).toBe(true);

  const group = await make({
    pattern: 'pager',
    page: 1,
    totalPages: 12,
    siblingCount: 1,
  });
  const pageEvents = record(group, 'button-group-page-change');

  // First page disables Previous.
  expect(kids(group)[0]!.hasAttribute('disabled')).toBe(true);
  expect(kids(group).some((b) => b.textContent === '…' && b.hasAttribute('disabled'))).toBe(
    true,
  );

  // Navigate forward via Next.
  kids(group).at(-1)!.click();
  await settle(group);
  expect(group.page).toBe(2);
  expect(pageEvents).toHaveLength(1);
  expect(pageEvents[0]!.detail).toEqual({
    page: 2,
    previousPage: 1,
    totalPages: 12,
  });

  // Jump to last page disables Next.
  group.page = 99;
  await settle(group);
  expect(group.page).toBe(12);
  expect(kids(group).at(-1)!.hasAttribute('disabled')).toBe(true);
  const currentBtn = kids(group).find((b) => b.getAttribute('aria-current') === 'page');
  expect(currentBtn?.textContent).toBe('12');

  // Safe handling when totalPages is 0 or NaN.
  group.totalPages = 0;
  group.page = Number.NaN;
  await settle(group);
  expect(group.page).toBe(1);
  expect(kids(group).every((b) => b.hasAttribute('disabled'))).toBe(true);
});

// ---- F04: Date range and quick filters ----

test('BUTTO-A04-F04 pattern="range" provides quick filters as structured data and validates custom ranges', async () => {
  const ref = new Date(Date.UTC(2026, 5, 15));
  const week = resolveDateRange('week', undefined, undefined, ref, 'en-US');
  expect(week).toMatchObject({
    preset: 'week',
    start: '2026-06-09',
    end: '2026-06-15',
    valid: true,
  });

  // Invalid calendar date and inverted range.
  expect(resolveDateRange('custom', '2026-02-30', '2026-03-01').valid).toBe(false);
  expect(resolveDateRange('custom', '2026-06-20', '2026-06-10').valid).toBe(false);
  expect(resolveDateRange(null).valid).toBe(false);

  const group = await make({ pattern: 'range' }, { lang: 'es' });
  const rangeEvents = record(group, 'button-group-range-change');

  kids(group)[1]!.click();
  await settle(group);
  expect(rangeEvents).toHaveLength(1);
  expect(rangeEvents[0]!.detail.preset).toBe('week');
  expect(rangeEvents[0]!.detail.valid).toBe(true);
  expect(group.selectedRange?.valid).toBe(true);
  expect(group.getOptionData('week')).toMatchObject({ preset: 'week', days: 7 });

  // Invalid custom range flags aria-invalid safely.
  group.value = 'custom';
  group.rangeStart = '2026-08-10';
  group.rangeEnd = '2026-08-01';
  await settle(group);
  expect(group.selectedRange?.valid).toBe(false);
  expect(part(group, 'group')?.getAttribute('aria-invalid')).toBe('true');

  // Empty options handled safely.
  group.options = [];
  await settle(group);
  expect(kids(group)).toHaveLength(0);
  expect(group.selectedRange?.preset).toBeNull();
});

// ---- F05: Split button pattern ----

test('BUTTO-A04-F05 splitMenu combines primary action with alternatives, remembering choice optionally', async () => {
  const group = await make(
    {
      splitMenu: [
        { value: 'publish', label: 'Publish now' },
        { value: 'schedule', label: 'Schedule' },
        { value: 'draft', label: 'Save draft' },
      ],
    },
    {},
    [button('Publish now', { value: 'publish' })],
  );
  const splitEvents = record(group, 'button-group-split-select');

  const trigger = group.shadowRoot?.querySelector<HTMLButtonElement>(
    '.trigger[data-kind="menu"]',
  );
  expect(trigger).not.toBeNull();
  trigger!.click();
  await settle(group);

  const items = group.shadowRoot!.querySelectorAll<HTMLButtonElement>(
    '#panel-menu [role="menuitem"]',
  );
  expect(items).toHaveLength(3);
  items[1]!.click();
  await settle(group);

  expect(splitEvents[0]!.detail).toEqual({
    value: 'schedule',
    label: 'Schedule',
    remembered: true,
  });
  expect(kids(group)[0]!.textContent).toBe('Schedule');

  // Disable remembering: label stays unchanged when another choice is selected.
  group.splitRemember = false;
  trigger!.click();
  await settle(group);
  const itemsAfter = group.shadowRoot!.querySelectorAll<HTMLButtonElement>(
    '#panel-menu [role="menuitem"]',
  );
  itemsAfter[2]!.click();
  await settle(group);
  expect(kids(group)[0]!.textContent).toBe('Schedule');
  expect(splitEvents[1]!.detail.remembered).toBe(false);

  // Empty splitMenu hides trigger safely and showMenu returns false.
  group.splitMenu = [];
  await settle(group);
  expect(group.showMenu('menu')).toBe(false);
});

test('BUTTO-A04-F05 splitMenu handles keyboard Alt+ArrowDown and viewport flipping', async () => {
  const group = await make(
    {
      splitMenu: [{ value: 'a', label: 'Action A' }],
    },
    {},
    [button('Primary', { value: 'primary' })],
  );
  const panel = group.shadowRoot!.querySelector<HTMLElement>('#panel-menu')!;
  const trigger = group.shadowRoot!.querySelector<HTMLElement>('.trigger[data-kind="menu"]')!;
  vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue({
    top: 800,
    bottom: 950,
    left: -20,
    right: 200,
    width: 220,
    height: 150,
  } as DOMRect);
  vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
    top: 760,
    bottom: 796,
    left: 0,
    right: 40,
    width: 40,
    height: 36,
  } as DOMRect);
  vi.stubGlobal('innerHeight', 800);

  group.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
  );
  await settle(group);
  expect(group.openedMenu).toBe('menu');
  expect(panel.hasAttribute('data-flip-block')).toBe(true);
  expect(panel.hasAttribute('data-flip-inline')).toBe(true);

  group.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await settle(group);
  expect(group.openedMenu).toBeNull();
});

// ---- F06: Keyboard roving navigation ----

test('BUTTO-A04-F06 roving navigation uses one tab stop, skips disabled, supports RTL and configurable wrapping', async () => {
  const group = await make(
    { roving: true, rovingWrap: true },
    {},
    [
      button('One'),
      button('Two', { disabled: '' }),
      button('Three'),
      button('Four'),
    ],
  );
  const rovingEvents = record(group, 'button-group-roving-change');
  expect(part(group, 'group')?.getAttribute('role')).toBe('toolbar');

  const btns = kids(group);
  expect(base(btns[0]!).getAttribute('tabindex')).toBe('0');
  expect(base(btns[2]!).getAttribute('tabindex')).toBe('-1');

  // ArrowRight skips disabled button 1 -> lands on 2.
  base(btns[0]!).focus();
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await settle(group);
  expect(rovingEvents.at(-1)?.detail.index).toBe(2);
  expect(base(btns[2]!).getAttribute('tabindex')).toBe('0');

  // End jumps to last enabled; ArrowRight wraps to first.
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  await settle(group);
  expect(rovingEvents.at(-1)?.detail.index).toBe(3);

  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await settle(group);
  expect(rovingEvents.at(-1)?.detail.index).toBe(0);

  // Disable wrapping -> ArrowLeft stays at 0.
  group.rovingWrap = false;
  await settle(group);
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  await settle(group);
  expect(rovingEvents.at(-1)?.detail.index).toBe(0);

  // RTL reverses ArrowLeft / ArrowRight.
  group.setAttribute('dir', 'rtl');
  await settle(group);
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  await settle(group);
  expect(rovingEvents.at(-1)?.detail.index).toBe(2);
});

// ---- F07: Typeahead and shortcuts ----

test('BUTTO-A04-F07 shortcuts and typeahead avoid conflicts, ignore IME, and support layouts', async () => {
  vi.useFakeTimers();
  const group = await make(
    { shortcuts: true, roving: true, mode: 'multiple' },
    {},
    [
      button('Alpha', { value: 'a', shortcut: 'Mod+1' }),
      button('Beta', { value: 'b', shortcut: 'Alt+B' }),
      button('Bravo', { value: 'br' }),
    ],
  );
  const shortcutEvents = record(group, 'button-group-shortcut');

  // Layout fallback via event.code when Alt produces non-Latin char.
  group.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: '∫',
      code: 'KeyB',
      altKey: true,
      bubbles: true,
    }),
  );
  await settle(group);
  expect(group.selectedValues).toEqual(['b']);
  expect(shortcutEvents[0]!.detail.kind).toBe('shortcut');

  // IME events are ignored.
  group.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Process',
      isComposing: true,
      bubbles: true,
    }),
  );
  expect(shortcutEvents).toHaveLength(1);

  // Typeahead moves to matching label and cycles after buffer reset.
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
  await settle(group);
  expect(shortcutEvents.at(-1)?.detail).toMatchObject({
    kind: 'typeahead',
    value: 'a',
  });

  vi.advanceTimersByTime(600);
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true }));
  await settle(group);
  expect(shortcutEvents.at(-1)?.detail).toMatchObject({
    kind: 'typeahead',
    value: 'b',
  });

  vi.advanceTimersByTime(600);
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true }));
  await settle(group);
  expect(shortcutEvents.at(-1)?.detail).toMatchObject({
    kind: 'typeahead',
    value: 'br',
  });

  // Conflict detection reports duplicate bindings.
  const conflicts = detectShortcutConflicts([
    { shortcut: 'Mod+B', value: 'bold' },
    { shortcut: 'ctrl+b', value: 'other' },
    { shortcut: 'Mod+b', value: 'dup' },
  ]);
  expect(conflicts).toHaveLength(1);
  expect(conflicts[0]!.combo).toBe('mod+b');
  expect(parseShortcutCombo('')).toBeNull();
  expect(findTypeaheadMatch([{ label: 'One', disabled: true }], 'o', 0)).toBe(-1);
});

test('BUTTO-A04-F07 WarButtonGroup.development warns on duplicate button shortcuts', async () => {
  WarButtonGroup.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await make(
    { shortcuts: true },
    {},
    [
      button('One', { shortcut: 'Mod+K' }),
      button('Two', { shortcut: 'mod+k' }),
    ],
  );
  expect(warn).toHaveBeenCalled();
});

// ---- F08: Data-driven rendering ----

test('BUTTO-A04-F08 options renders via field mapping, reuses nodes efficiently, handles empty/duplicates/many', async () => {
  const items = [
    { id: 'cut', title: 'Cut', isOff: false },
    { id: 'copy', title: 'Copy', isOff: false },
    { id: 'paste', title: 'Paste', isOff: true },
  ];
  const group = await make({
    mode: 'single',
    options: items as unknown as WarButtonGroupOption[],
    optionFields: { value: 'id', label: 'title', disabled: 'isOff' },
  });
  expect(kids(group).map((b) => b.textContent)).toEqual(['Cut', 'Copy', 'Paste']);
  expect(kids(group)[2]!.hasAttribute('disabled')).toBe(true);

  const firstNode = kids(group)[0]!;
  // Update label in-place without recreating DOM node.
  group.options = [
    { id: 'cut', title: 'Cut selection', isOff: false },
    { id: 'copy', title: 'Copy', isOff: false },
  ] as unknown as WarButtonGroupOption[];
  await settle(group);
  expect(kids(group)[0]).toBe(firstNode);
  expect(firstNode.textContent).toBe('Cut selection');

  // Handles many items (150) cleanly.
  group.optionFields = undefined;
  group.options = Array.from({ length: 150 }, (_, i) => ({
    value: `item-${i}`,
    label: `Item ${i}`,
  }));
  await settle(group);
  expect(kids(group)).toHaveLength(150);

  // Handles duplicates & empty safely.
  expect(
    normalizeOptions([
      { value: 'dup', label: 'A' },
      { value: 'dup', label: 'B' },
    ])[1]!.duplicate,
  ).toBe(true);
  group.options = [];
  await settle(group);
  expect(kids(group)).toHaveLength(0);
});

// ---- F09: Persistence of choice ----

test('BUTTO-A04-F09 persistKey saves, restores, handles corrupt schema, private mode and reset', async () => {
  const g1 = await make(
    { mode: 'single', persistKey: 'test-align', defaultValue: 'left' },
    {},
    [
      button('Left', { value: 'left' }),
      button('Center', { value: 'center' }),
      button('Right', { value: 'right' }),
    ],
  );
  kids(g1)[2]!.click();
  await settle(g1);
  expect(localStorage.getItem('test-align')).toContain('right');

  // New mount restores persisted choice.
  const g2 = await make(
    { mode: 'single', persistKey: 'test-align', defaultValue: 'left' },
    {},
    [
      button('Left', { value: 'left' }),
      button('Center', { value: 'center' }),
      button('Right', { value: 'right' }),
    ],
  );
  expect(g2.selectedValues).toEqual(['right']);

  // Reset clears storage and restores defaultValue.
  g2.reset();
  await settle(g2);
  expect(g2.selectedValues).toEqual(['left']);
  expect(localStorage.getItem('test-align')).toBeNull();

  // Corrupt schema is ignored safely.
  localStorage.setItem('bad-schema', '{"v":99,"values":["center"]}');
  const g3 = await make(
    { mode: 'single', persistKey: 'bad-schema', defaultValue: 'left' },
    {},
    [button('Left', { value: 'left' }), button('Center', { value: 'center' })],
  );
  expect(g3.selectedValues).toEqual(['left']);

  // Private mode throwing storage errors does not crash.
  const brokenStorage: StorageLike = {
    getItem() {
      throw new DOMException('Blocked', 'SecurityError');
    },
    setItem() {
      throw new DOMException('Quota', 'QuotaExceededError');
    },
    removeItem() {
      throw new DOMException('Blocked', 'SecurityError');
    },
  };
  expect(readPersistedChoice(brokenStorage, 'k')).toBeNull();

  // Storage optional ('none').
  const g4 = await make(
    { mode: 'single', persistKey: 'opt-none', persistStorage: 'none' },
    {},
    [button('A', { value: 'a' }), button('B', { value: 'b' })],
  );
  kids(g4)[1]!.click();
  await settle(g4);
  expect(localStorage.getItem('opt-none')).toBeNull();
});

// ---- F10: Responsive toolbar integration ----

test('BUTTO-A04-F10 toolbar evaluates priority collapse rules on resize, rotation and zoom', async () => {
  const states = evaluateToolbarGroups(
    [
      { id: 'format', width: 200, priority: 10 },
      { id: 'align', width: 160, priority: 5 },
      { id: 'export', width: 140, priority: 1 },
    ],
    240,
    [{ id: 'export', priority: 1, maxWidth: 300, collapse: 'overflow' }],
  );
  expect(states.get('export')).toBe('collapsed');
  expect(states.get('format')).not.toBe('collapsed');

  const container = document.createElement('div');
  const primary = new WarButtonGroup();
  primary.id = 'g-primary';
  primary.label = 'Primary';
  primary.toolbar = true;
  primary.toolbarPriority = 10;
  primary.append(button('Save'), button('Undo'));

  const secondary = new WarButtonGroup();
  secondary.id = 'g-secondary';
  secondary.label = 'Secondary';
  secondary.toolbar = true;
  secondary.toolbarPriority = 1;
  secondary.append(button('Share'), button('Export'));

  container.append(primary, secondary);
  document.body.append(container);
  await settle(primary);
  await settle(secondary);

  vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
    width: 150,
  } as DOMRect);
  vi.spyOn(primary, 'getBoundingClientRect').mockReturnValue({
    width: 120,
  } as DOMRect);
  vi.spyOn(secondary, 'getBoundingClientRect').mockReturnValue({
    width: 140,
  } as DOMRect);

  const collapseEvents = record(secondary, 'button-group-toolbar-collapse');
  window.dispatchEvent(new Event('orientationchange'));
  await settle(secondary);
  expect(collapseEvents.length).toBeGreaterThanOrEqual(1);
  expect(secondary.getAttribute('data-toolbar-state')).not.toBe('expanded');
});

// ---- F11: Analytics-free hooks ----

test('BUTTO-A04-F11 interaction emits strictly plain JSON payloads without network calls and skips disabled/readonly', async () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);

  const group = await make(
    { mode: 'single', interaction: true },
    {},
    [
      button('Public', { value: 'pub' }),
      button('Private', { value: 'secret-token', 'data-private': '' }),
      button('Disabled', { value: 'dis', disabled: '' }),
    ],
  );
  const events = record(group, 'button-group-interaction');

  kids(group)[0]!.click();
  await settle(group);
  expect(events).toHaveLength(1);
  const detail = events[0]!.detail;
  expect(detail).toMatchObject({
    kind: 'select',
    value: 'pub',
    values: ['pub'],
    index: 0,
    source: 'pointer',
  });
  expect(() => JSON.stringify(detail)).not.toThrow();

  // Disabled button emits nothing.
  kids(group)[2]!.click();
  await settle(group);
  expect(events).toHaveLength(1);

  // Readonly emits nothing.
  group.readOnly = true;
  await settle(group);
  kids(group)[0]!.click();
  await settle(group);
  expect(events).toHaveLength(1);

  // Private button redacts value in action mode.
  group.readOnly = false;
  group.mode = 'action';
  await settle(group);
  kids(group)[1]!.click();
  await settle(group);
  expect(events.at(-1)?.detail.value).toBe('[redacted]');
  expect(fetchSpy).not.toHaveBeenCalled();
});

// ---- F12: Imperative API ----

test('BUTTO-A04-F12 focus(), select(), reset() are safe before mount, with removed nodes, and rapid calls', async () => {
  const unmounted = new WarButtonGroup();
  unmounted.mode = 'single';
  expect(() => unmounted.focus()).not.toThrow();
  expect(unmounted.select('missing')).toBe(false);
  expect(unmounted.reset()).toBe(false);

  // Pre-mount select with children attached works once mounted.
  unmounted.label = 'Choices';
  unmounted.append(button('Alpha', { value: 'a' }), button('Beta', { value: 'b' }));
  expect(unmounted.select('b')).toBe(true);
  document.body.append(unmounted);
  await settle(unmounted);
  expect(unmounted.selectedValues).toEqual(['b']);

  // Documented event order for select(): war-change-request -> war-change -> war-button-group-interaction.
  unmounted.interaction = true;
  await settle(unmounted);
  const order: string[] = [];
  for (const name of [
    'war-change-request',
    'war-change',
    'war-button-group-interaction',
  ]) {
    unmounted.addEventListener(name, () => order.push(name));
  }

  // Rapid synchronous calls settle cleanly on final value.
  unmounted.select('a');
  unmounted.select('b');
  await settle(unmounted);
  expect(unmounted.selectedValues).toEqual(['b']);
  expect(order).toEqual([
    'war-change-request',
    'war-change',
    'war-button-group-interaction',
    'war-change-request',
    'war-change',
    'war-button-group-interaction',
  ]);

  // Removed nodes handled safely by focus() and select().
  const first = kids(unmounted)[0]!;
  first.remove();
  await settle(unmounted);
  expect(unmounted.select('a')).toBe(false);
  expect(() => unmounted.focus({ index: 0 })).not.toThrow();
  expect(unmounted.reset()).toBe(true);
  await settle(unmounted);
  expect(unmounted.selectedValues).toEqual([]);
});
