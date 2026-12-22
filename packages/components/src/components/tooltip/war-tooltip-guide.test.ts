import { afterEach, expect, test, vi } from 'vitest';
import './full.js'; // positions are read right after an update
import { WarTooltipGuide } from './war-tooltip-guide.js';
import { tooltipGuideStyles } from './tooltip-guide-styles.js';
const position = vi.hoisted(() => ({
  compute: vi.fn((target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    return Promise.resolve({ x: rect.x, y: rect.y });
  }),
  stop: vi.fn(),
  track: vi.fn(
    (_target: HTMLElement, _panel: HTMLElement, update: () => void) => {
      update();
      return position.stop;
    },
  ),
}));
vi.mock('@floating-ui/dom', () => ({
  computePosition: position.compute,
  autoUpdate: position.track,
  flip: vi.fn(),
  offset: vi.fn(),
  shift: vi.fn(),
}));

function target(label = 'Export', x = 30) {
  const button = document.createElement('button');
  button.textContent = label;
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ x, y: 40, width: 80, height: 25 }),
  );
  document.body.append(button);
  return button;
}

async function add(props: Partial<WarTooltipGuide> = {}, anchor?: HTMLElement) {
  const guide = new WarTooltipGuide();
  Object.assign(
    guide,
    { target: anchor ?? target(), content: 'Export the report' },
    props,
  );
  document.body.append(guide);
  await guide.updateComplete;
  return guide;
}

const panel = (guide: WarTooltipGuide) =>
  guide.shadowRoot!.querySelector<HTMLElement>('[part=panel]')!;
const control = (guide: WarTooltipGuide, name: string) =>
  [...guide.shadowRoot!.querySelectorAll('button')].find(
    (button) => button.textContent?.trim() === name,
  )!;
const announcement = (guide: WarTooltipGuide) =>
  guide.shadowRoot?.querySelector('[role=status]')?.textContent;

async function update(guide: WarTooltipGuide) {
  for (let turn = 0; turn < 3; turn++) await guide.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

test('TOOL-A04-F01 an accessible hotspot opens the guide and obeys reduced motion', async () => {
  const anchor = target();
  const guide = await add(
    { beacon: { label: 'Learn about Export', pulse: true } },
    anchor,
  );
  const beacon =
    guide.shadowRoot!.querySelector<HTMLButtonElement>('[part=beacon]')!;
  expect(beacon.tagName).toBe('BUTTON');
  expect(beacon.getAttribute('aria-label')).toBe('Learn about Export');
  expect(beacon.hasAttribute('data-pulse')).toBe(true);
  expect(beacon.style.left).toBe('30px');
  beacon.click();
  await update(guide);
  expect(guide.open).toBe(true);
  expect(beacon.getAttribute('aria-expanded')).toBe('true');
  expect(tooltipGuideStyles.map((rule) => rule.cssText).join('')).toContain(
    'prefers-reduced-motion',
  );
  guide.hide();
  await update(guide);
  expect(beacon.hidden).toBe(true);
});

test('TOOL-A04-F02 show-once survives a new instance and reset clears optional storage', async () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
  const first = await add({ once: true, persistKey: 'a04-first-run', storage });
  expect(await first.show()).toBe(true);
  first.hide();
  expect(announcement(first)).not.toBe('Hint dismissed');
  await update(first);
  expect(announcement(first)).toBe('Hint dismissed');
  first.remove();
  const second = await add({
    once: true,
    persistKey: 'a04-first-run',
    storage,
  });
  expect(await second.show()).toBe(false);
  expect(values.size).toBe(1);
  second.reset();
  expect(values.size).toBe(0);
  expect(await second.show()).toBe(true);
  const memoryOnly = await add({ once: true });
  expect(await memoryOnly.show()).toBe(true);
  memoryOnly.hide();
  expect(await memoryOnly.show()).toBe(false);
});

test('TOOL-A04-F03 sequences keep source order, skip missing anchors and reposition', async () => {
  const first = target('First', 10);
  const last = target('Last', 150);
  const guide = await add({
    sequence: [
      { text: 'First feature', target: first },
      { text: 'Unavailable', target: '#missing-sequence-anchor' },
      { text: 'Last feature', target: last },
    ],
  });
  expect(await guide.show()).toBe(true);
  await update(guide);
  expect(panel(guide).style.left).toBe('10px');
  control(guide, 'Next').click();
  await update(guide);
  expect(panel(guide).textContent).toContain('Last feature');
  expect(panel(guide).style.left).toBe('150px');
  expect(announcement(guide)).toBe('Step 3 of 3');
  control(guide, 'Skip guide').click();
  expect(guide.open).toBe(false);
});

test('TOOL-A04-F04 spotlight creates the cutout, supports click-through and restores focus on Escape', async () => {
  const origin = target('Launch');
  const anchor = target('Highlight');
  origin.focus();
  const guide = await add({ spotlight: { padding: 5 } }, anchor);
  expect(await guide.show()).toBe(true);
  await update(guide);
  const veil =
    guide.shadowRoot!.querySelector<HTMLElement>('[part=spotlight]')!;
  expect(veil.hidden).toBe(false);
  expect(veil.getAttribute('aria-hidden')).toBe('true');
  expect(veil.hasAttribute('data-block')).toBe(true);
  expect(veil.querySelector<HTMLElement>('[data-shade]')?.style.height).toBe(
    '35px',
  );
  expect(document.activeElement).toBe(anchor);
  guide.spotlight = { clickThrough: true };
  await update(guide);
  expect(veil.hasAttribute('data-block')).toBe(false);
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
  );
  await update(guide);
  expect(guide.open).toBe(false);
  expect(document.activeElement).toBe(origin);
});

test('TOOL-A04-F05 condition counts and idle limits use local data and a polite announcement', async () => {
  vi.useFakeTimers();
  const guide = await add({
    when: { event: 'guide-repeat', count: 2, idle: 100, limit: 1 },
  });
  guide.signal('unrelated');
  guide.signal('guide-repeat');
  await vi.advanceTimersByTimeAsync(100);
  expect(guide.open).toBe(false);
  document.dispatchEvent(new Event('guide-repeat'));
  await vi.advanceTimersByTimeAsync(99);
  expect(guide.open).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  await update(guide);
  expect(guide.open).toBe(true);
  expect(announcement(guide)).toBe('Export the report');
  guide.hide();
  guide.signal('guide-repeat');
  guide.signal('guide-repeat');
  await vi.advanceTimersByTimeAsync(1000);
  expect(guide.open).toBe(false);
});

test('TOOL-A04-F06 a shared cap admits the priority winner and resets on the UTC day boundary', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-02-03T23:59:59Z'));
  const cap = { group: 'a04-cap', daily: 1, session: 2 };
  const low = await add({ cap, priority: 1 });
  const high = await add({ cap, priority: 20 });
  const admissions = Promise.all([low.show(), high.show()]);
  await vi.advanceTimersByTimeAsync(0);
  expect(await admissions).toEqual([false, true]);
  high.hide();
  vi.setSystemTime(new Date('2026-02-04T00:00:01Z'));
  const tomorrow = low.show();
  await vi.advanceTimersByTimeAsync(0);
  expect(await tomorrow).toBe(true);
  low.hide();
  vi.setSystemTime(new Date('2026-02-05T00:00:00Z'));
  const sessionLimit = high.show();
  await vi.advanceTimersByTimeAsync(0);
  expect(await sessionLimit).toBe(false);
});

test('TOOL-A04-F07 help mode is shared, has one banner, and exits across the group', async () => {
  const anchor = target('Explore');
  const first = await add({ helpGroup: 'a04-help' });
  const second = await add({ helpGroup: 'a04-help' }, anchor);
  first.helpMode = true;
  await update(first);
  await update(second);
  const banner = (guide: WarTooltipGuide) =>
    guide.shadowRoot!.querySelector<HTMLElement>('[part=banner]')!;
  expect(second.helpMode).toBe(true);
  expect(banner(first).hidden).toBe(false);
  expect(banner(second).hidden).toBe(true);
  anchor.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  await update(second);
  expect(second.open).toBe(true);
  control(first, 'Exit help mode').click();
  await update(second);
  expect(second.open).toBe(false);
  expect(banner(first).hidden).toBe(true);
});

test('TOOL-A04-F08 renders a safe external link with a clear accessible name', async () => {
  const guide = await add({
    learnMore: { url: 'https://example.test/help', label: 'Export guide' },
  });
  await guide.show();
  await update(guide);
  const link = panel(guide).querySelector<HTMLAnchorElement>('a')!;
  expect(link.href).toBe('https://example.test/help');
  expect(link.target).toBe('_blank');
  expect(link.rel).toBe('noopener noreferrer');
  expect(link.getAttribute('aria-label')).toContain('Export guide');
  guide.learnMore = 'javascript:invalid';
  await update(guide);
  expect(panel(guide).querySelector('a')).toBeNull();
});

test('TOOL-A04-F09 sends one local feedback event without making requests', async () => {
  const guide = await add({
    feedback: true,
    steps: [{ text: 'Help', id: 'report-guide' }],
  });
  const local = vi.fn();
  const fetch = vi.spyOn(globalThis, 'fetch');
  guide.addEventListener('war-guide-feedback', local);
  await guide.show();
  await update(guide);
  control(guide, 'Not helpful').click();
  control(guide, 'Helpful').click();
  await update(guide);
  expect(local).toHaveBeenCalledOnce();
  expect((local.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    helpful: false,
    step: 0,
    id: 'report-guide',
  });
  expect(control(guide, 'Helpful').disabled).toBe(true);
  expect(fetch).not.toHaveBeenCalled();
});

test('TOOL-A04-F10 waits for a hidden target and closes on removal without retaining observers', async () => {
  vi.useFakeTimers();
  const anchor = target();
  anchor.hidden = true;
  const guide = await add({ waitForTarget: true }, anchor);
  const show = guide.show();
  await vi.advanceTimersByTimeAsync(0);
  expect(await show).toBe(false);
  expect(guide.waiting).toBe(true);
  expect(position.track).not.toHaveBeenCalled();
  anchor.hidden = false;
  await vi.advanceTimersByTimeAsync(1);
  await update(guide);
  expect(guide.open).toBe(true);
  anchor.remove();
  await vi.advanceTimersByTimeAsync(1);
  await update(guide);
  expect(guide.open).toBe(false);
  expect(position.stop).toHaveBeenCalled();
});

test('TOOL-A04-F11 tour numbers advance, go back and skip without moving the anchor', async () => {
  const guide = await add({
    steps: [{ text: 'Choose' }, { text: 'Review' }, { text: 'Confirm' }],
  });
  await guide.show();
  await update(guide);
  expect(panel(guide).textContent).toContain('Step 1 of 3');
  expect(control(guide, 'Previous').disabled).toBe(true);
  control(guide, 'Next').click();
  await update(guide);
  expect(panel(guide).textContent).toContain('Step 2 of 3');
  control(guide, 'Previous').click();
  await update(guide);
  expect(guide.step).toBe(0);
  control(guide, 'Skip guide').click();
  expect(guide.open).toBe(false);
});

test('TOOL-A04-F12 a nudge preserves field input and fades at most its configured count', async () => {
  vi.useFakeTimers();
  const field = document.createElement('input');
  document.body.append(field);
  field.focus();
  const guide = await add({ nudge: { limit: 1 } }, field);
  const shown = guide.show();
  await vi.advanceTimersByTimeAsync(0);
  expect(await shown).toBe(true);
  await update(guide);
  expect(panel(guide).getAttribute('role')).toBe('tooltip');
  expect(panel(guide).querySelector('button')).toBeNull();
  field.value = 'New report';
  const input = new Event('input', { cancelable: true });
  field.dispatchEvent(input);
  expect(input.defaultPrevented).toBe(false);
  expect(document.activeElement).toBe(field);
  await update(guide);
  expect(panel(guide).hasAttribute('data-fading')).toBe(true);
  await vi.advanceTimersByTimeAsync(140);
  expect(guide.open).toBe(false);
  const repeat = guide.show();
  await vi.advanceTimersByTimeAsync(0);
  expect(await repeat).toBe(false);
});
