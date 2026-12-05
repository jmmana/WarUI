import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarBackToTop } from './war-back-to-top.js';
import {
  avoidShift,
  milestoneFor,
  parseRules,
  progressRatio,
  resolveResponsive,
} from './placement.js';

const frame = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 40));

function geometry(scrollHeight: number, client = 800): void {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    value: scrollHeight,
    configurable: true,
  });
  Object.defineProperty(document.documentElement, 'clientHeight', {
    value: client,
    configurable: true,
  });
}

async function scrollTo(top: number): Promise<void> {
  Object.defineProperty(window, 'scrollY', { value: top, configurable: true });
  window.dispatchEvent(new Event('scroll'));
  await frame();
}

function width(value: number): void {
  Object.defineProperty(window, 'innerWidth', {
    value,
    configurable: true,
  });
}

async function add(
  attributes: Record<string, string> = {},
): Promise<WarBackToTop> {
  const el = new WarBackToTop();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  await frame();
  return el;
}

const part = (el: WarBackToTop, name: string): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>(`[part=${name}]`) ?? null;

const instanceCss = (el: WarBackToTop): string =>
  el.shadowRoot?.querySelector('style[data-war-back-to-top-instance]')?.textContent ?? '';


function box(top: number, bottom: number, left = 900, right = 960): DOMRect {
  return {
    top,
    bottom,
    left,
    right,
    width: right - left,
    height: bottom - top,
  } as DOMRect;
}

beforeEach(() => {
  geometry(2000);
  width(1024);
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

// BACK-A03-F01 corner and edge placement
test('BACK-A03-F01 defaults to the bottom end corner', async () => {
  const el = await add();
  expect(el.position).toBe('bottom-end');
  expect(el.getAttribute('data-position')).toBe('bottom-end');
});

test('BACK-A03-F01 accepts every corner and edge', async () => {
  const el = await add();
  for (const position of [
    'bottom-start',
    'top-end',
    'top-start',
    'bottom',
    'top',
    'start',
    'end',
  ] as const) {
    el.position = position;
    await el.updateComplete;
    expect(el.getAttribute('data-position')).toBe(position);
  }
});

test('BACK-A03-F01 invalid positions fall back to the default', async () => {
  const el = await add({ position: 'middle' });
  expect(el.position).toBe('bottom-end');
  expect(el.getAttribute('data-position')).toBe('bottom-end');
});

test('BACK-A03-F01 offset sets the edge distance and ignores invalid values', async () => {
  const el = await add({ offset: '24' });
  expect(instanceCss(el)).toContain('--war-back-to-top-edge: 24px');
  el.offset = 5000;
  await el.updateComplete;
  expect(instanceCss(el)).toContain('--war-back-to-top-edge: 1000px');
  el.offset = -4;
  await el.updateComplete;
  expect(instanceCss(el)).toContain('--war-back-to-top-edge: 0px');
  el.offset = Number.NaN;
  await el.updateComplete;
  expect(instanceCss(el)).not.toContain('--war-back-to-top-edge:');
});

test('BACK-A03-F01 keeps the same accessible button at any position', async () => {
  const el = await add({ position: 'top-start' });
  const native = el.shadowRoot?.querySelector('button');
  expect(native?.getAttribute('aria-label')).toBe('Back to top');
});

// BACK-A03-F02 offset from other fixed elements
test('BACK-A03-F02 avoidShift lifts above elements in the same column only', () => {
  const button = box(740, 780);
  expect(avoidShift('bottom', button, [box(740, 800)], 800)).toBe(68);
  expect(avoidShift('bottom', button, [box(740, 800, 0, 100)], 800)).toBe(0);
  expect(avoidShift('bottom', button, [box(0, 60)], 800)).toBe(0);
  expect(avoidShift('top', button, [box(0, 60)], 800)).toBe(68);
  expect(
    avoidShift('bottom', button, [box(700, 800), box(650, 700)], 800),
  ).toBe(158);
  expect(avoidShift('bottom', button, [box(0, 0)], 800)).toBe(0);
});

test('BACK-A03-F02 moves clear of a matching element and follows it', async () => {
  const chat = document.createElement('div');
  chat.id = 'chat';
  let rect = box(740, 800);
  chat.getBoundingClientRect = () => rect;
  document.body.append(chat);
  const el = await add({ avoid: '#chat' });
  const base = part(el, 'base')!;
  base.getBoundingClientRect = () => box(740, 780);
  el.refresh();
  await el.updateComplete;
  expect(instanceCss(el)).toContain('--war-back-to-top-lift: 68px');
  rect = box(700, 800);
  el.refresh();
  await el.updateComplete;
  expect(instanceCss(el)).toContain('--war-back-to-top-lift: 108px');
});

test('BACK-A03-F02 reacts to elements that appear later', async () => {
  geometry(2000, 800);
  const el = await add({ avoid: '.cookie' });
  const base = part(el, 'base')!;
  base.getBoundingClientRect = () => box(740, 780);
  const bar = document.createElement('div');
  bar.className = 'cookie';
  bar.getBoundingClientRect = () => box(720, 800, 0, 1024);
  document.body.append(bar);
  await frame();
  await el.updateComplete;
  expect(instanceCss(el)).toContain('--war-back-to-top-lift: 88px');
});

test('BACK-A03-F02 invalid selectors and missing elements are harmless', async () => {
  const el = await add({ avoid: '###' });
  expect(part(el, 'base')?.hasAttribute('style')).toBe(false);
  el.avoid = '#missing';
  await el.updateComplete;
  expect(part(el, 'base')?.hasAttribute('style')).toBe(false);
});

test('BACK-A03-F02 hidden elements and inline mode are ignored', async () => {
  const chat = document.createElement('div');
  chat.id = 'chat';
  chat.hidden = true;
  chat.getBoundingClientRect = () => box(740, 800);
  document.body.append(chat);
  const el = await add({ avoid: '#chat' });
  const base = part(el, 'base')!;
  base.getBoundingClientRect = () => box(740, 780);
  el.refresh();
  await el.updateComplete;
  expect(base.hasAttribute('style')).toBe(false);
  chat.hidden = false;
  el.mode = 'inline';
  el.refresh();
  await el.updateComplete;
  expect(base.hasAttribute('style')).toBe(false);
});

// BACK-A03-F03 inline versus fixed
test('BACK-A03-F03 defaults to fixed and switches to inline', async () => {
  const el = await add();
  expect(el.mode).toBe('fixed');
  el.mode = 'inline';
  await el.updateComplete;
  expect(el.getAttribute('mode')).toBe('inline');
});

test('BACK-A03-F03 invalid modes fall back to fixed and the button still works', async () => {
  const el = await add({ mode: 'sticky' });
  expect(el.mode).toBe('fixed');
  el.mode = 'inline';
  await el.updateComplete;
  const ended = vi.fn();
  el.addEventListener('war-scroll-end', ended);
  await el.scrollToTop();
  expect(ended).toHaveBeenCalledTimes(1);
});

// BACK-A03-F04 size variants
test('BACK-A03-F04 mirrors size and shape and rejects invalid values', async () => {
  const el = await add({ size: 'xl', shape: 'pill' });
  expect(el.getAttribute('data-size')).toBe('xl');
  expect(el.shape).toBe('pill');
  el.size = 'huge' as never;
  el.shape = 'star' as never;
  await el.updateComplete;
  expect(el.size).toBe('md');
  expect(el.shape).toBe('circle');
  expect(el.getAttribute('data-size')).toBe('md');
});

test('BACK-A03-F04 keeps every size operable by name and keyboard', async () => {
  for (const size of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
    const el = await add({ size });
    const native = el.shadowRoot?.querySelector('button');
    expect(native?.tagName).toBe('BUTTON');
    expect(native?.getAttribute('aria-label')).toBe('Back to top');
    expect(native?.hasAttribute('tabindex')).toBe(false);
    el.remove();
  }
});

// BACK-A03-F05 icon and label
test('BACK-A03-F05 shows the arrow by default and a chevron on request', async () => {
  const el = await add();
  expect(part(el, 'icon')?.querySelector('path')?.getAttribute('d')).toBe(
    'M12 19V5M5 12l7-7 7 7',
  );
  el.icon = 'chevron';
  await el.updateComplete;
  expect(part(el, 'icon')?.querySelector('path')?.getAttribute('d')).toBe(
    'M6 15l6-6 6 6',
  );
  el.icon = 'bogus' as never;
  await el.updateComplete;
  expect(el.icon).toBe('arrow');
});

test('BACK-A03-F05 show-label renders the label without doubling the accessible name', async () => {
  const el = await add({ 'show-label': '', label: 'Top of page' });
  const label = part(el, 'label');
  expect(label?.textContent?.trim()).toBe('Top of page');
  expect(label?.getAttribute('aria-hidden')).toBe('true');
  expect(
    el.shadowRoot?.querySelector('button')?.getAttribute('aria-label'),
  ).toBe('Top of page');
});

test('BACK-A03-F05 label falls back to the localized name and long labels stay in one node', async () => {
  const el = await add({ 'show-label': '' });
  expect(part(el, 'label')?.textContent?.trim()).toBe('Back to top');
  el.label = 'x'.repeat(200);
  await el.updateComplete;
  expect(part(el, 'label')?.textContent?.trim()).toHaveLength(200);
});

test('BACK-A03-F05 icon none with a label drops the icon, without one it falls back to the arrow', async () => {
  const el = await add({ icon: 'none', 'show-label': '' });
  expect(part(el, 'icon')).toBeNull();
  el.showLabel = false;
  await el.updateComplete;
  expect(part(el, 'icon')).not.toBeNull();
});

test('BACK-A03-F05 a slotted icon replaces the default arrow', async () => {
  const el = new WarBackToTop();
  const custom = document.createElement('span');
  custom.textContent = 'Up';
  el.append(custom);
  document.body.append(el);
  await el.updateComplete;
  expect(part(el, 'icon')?.querySelector('slot')?.assignedNodes()).toEqual([
    custom,
  ]);
});

// BACK-A03-F06 extended button on hover
test('BACK-A03-F06 expand-on-hover renders a collapsible label and keeps the name', async () => {
  const el = await add({ 'expand-on-hover': '' });
  expect(el.hasAttribute('expand-on-hover')).toBe(true);
  expect(part(el, 'label')?.textContent?.trim()).toBe('Back to top');
  expect(
    el.shadowRoot?.querySelector('button')?.getAttribute('aria-label'),
  ).toBe('Back to top');
});

test('BACK-A03-F06 the label is absent without the option and stays when show-label is set', async () => {
  const el = await add();
  expect(part(el, 'label')).toBeNull();
  el.expandOnHover = true;
  await el.updateComplete;
  expect(part(el, 'label')).not.toBeNull();
  el.expandOnHover = false;
  el.showLabel = true;
  await el.updateComplete;
  expect(part(el, 'label')).not.toBeNull();
});

// BACK-A03-F07 scroll progress ring
test('BACK-A03-F07 progress maths clamps and handles short pages', () => {
  expect(progressRatio(600, 1200)).toBe(0.5);
  expect(progressRatio(-50, 1200)).toBe(0);
  expect(progressRatio(5000, 1200)).toBe(1);
  expect(progressRatio(10, 0)).toBe(0);
  expect(progressRatio(Number.NaN, 100)).toBe(0);
});

test('BACK-A03-F07 the ring follows the scroll position and is hidden from assistive technology', async () => {
  const el = await add({ progress: '' });
  await scrollTo(600);
  await el.updateComplete;
  const ring = part(el, 'ring');
  expect(ring?.getAttribute('aria-hidden')).toBe('true');
  expect(ring?.querySelector('.bar')?.getAttribute('stroke-dashoffset')).toBe(
    '50',
  );
  await scrollTo(1200);
  await el.updateComplete;
  expect(ring?.querySelector('.bar')?.getAttribute('stroke-dashoffset')).toBe(
    '0',
  );
});

test('BACK-A03-F07 there is no ring unless requested and dynamic height is re-read', async () => {
  const el = await add();
  expect(part(el, 'ring')).toBeNull();
  el.progress = true;
  await scrollTo(600);
  geometry(3000);
  el.refresh();
  await el.updateComplete;
  const dash = part(el, 'ring')
    ?.querySelector('.bar')
    ?.getAttribute('stroke-dashoffset');
  expect(dash).toBe('72.7');
});

// BACK-A03-F08 reading progress with percent
test('BACK-A03-F08 milestones are the reached quarter marks', () => {
  expect([0, 24, 25, 74, 75, 100].map(milestoneFor)).toEqual([
    0, 0, 25, 50, 75, 100,
  ]);
});

test('BACK-A03-F08 shows the rounded percent and keeps the accessible name', async () => {
  const el = await add({ 'show-percent': '' });
  await scrollTo(401);
  await el.updateComplete;
  expect(part(el, 'percent')?.textContent).toBe('33%');
  expect(part(el, 'percent')?.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'icon')).toBeNull();
  expect(
    el.shadowRoot?.querySelector('button')?.getAttribute('aria-label'),
  ).toBe('Back to top');
});

test('BACK-A03-F08 announces milestones politely, once per crossing', async () => {
  const el = await add({ 'show-percent': '' });
  const status = part(el, 'status')!;
  expect(status.getAttribute('role')).toBe('status');
  expect(status.getAttribute('aria-live')).toBe('polite');
  await scrollTo(400);
  await el.updateComplete;
  expect(status.textContent).toBe('25% read');
  await scrollTo(700);
  await el.updateComplete;
  expect(status.textContent).toBe('50% read');
  await scrollTo(720);
  await el.updateComplete;
  expect(status.textContent).toBe('50% read');
});

test('BACK-A03-F08 can be silenced and is off by default', async () => {
  const quiet = await add({
    'show-percent': '',
    'announce-milestones': 'false',
  });
  await scrollTo(1200);
  await quiet.updateComplete;
  expect(part(quiet, 'status')?.textContent).toBe('');
  expect(part(quiet, 'percent')?.textContent).toBe('100%');
  const plain = await add();
  expect(part(plain, 'percent')).toBeNull();
});

// BACK-A03-F09 safe areas and viewport units
test('BACK-A03-F09 safe areas are on by default and can be turned off', async () => {
  const el = await add();
  expect(el.safeArea).toBe(true);
  expect(el.hasAttribute('data-safe-area')).toBe(false);
  const off = await add({ 'safe-area': 'false' });
  expect(off.safeArea).toBe(false);
  expect(off.getAttribute('data-safe-area')).toBe('off');
  off.safeArea = true;
  await off.updateComplete;
  expect(off.hasAttribute('data-safe-area')).toBe(false);
});

// BACK-A03-F10 z-index and stacking
test('BACK-A03-F10 z-index is applied as a token and removed again', async () => {
  const el = await add({ 'z-index': '999' });
  expect(instanceCss(el)).toContain('--war-back-to-top-layer: 999');
  el.zIndex = 12.9;
  await el.updateComplete;
  expect(instanceCss(el)).toContain('--war-back-to-top-layer: 12');
  el.zIndex = undefined;
  await el.updateComplete;
  expect(instanceCss(el)).not.toContain('--war-back-to-top-layer:');
});

test('BACK-A03-F10 invalid values leave the stylesheet token in charge', async () => {
  const el = await add({ 'z-index': 'high' });
  expect(instanceCss(el)).not.toContain('--war-back-to-top-layer:');
});

// BACK-A03-F11 shadow, border and elevation
test('BACK-A03-F11 elevation is clamped to 0-5 and reflected', async () => {
  const el = await add({ elevation: '3' });
  expect(el.getAttribute('elevation')).toBe('3');
  el.elevation = 9;
  await el.updateComplete;
  expect(el.elevation).toBe(5);
  el.elevation = -2;
  await el.updateComplete;
  expect(el.elevation).toBe(0);
  el.elevation = 2.6;
  await el.updateComplete;
  expect(el.elevation).toBe(3);
  el.elevation = Number.NaN;
  await el.updateComplete;
  expect(el.elevation).toBe(0);
});

// BACK-A03-F12 responsive rules
test('BACK-A03-F12 parses rules from JSON and drops invalid entries', () => {
  expect(parseRules('not json')).toEqual([]);
  expect(parseRules('{"a":1}')).toEqual([]);
  expect(
    parseRules(
      '[{"maxWidth":600,"size":"sm","position":"bottom"},null,{"size":"giant","hidden":"yes"}]',
    ),
  ).toEqual([{ maxWidth: 600, size: 'sm', position: 'bottom' }, {}]);
});

test('BACK-A03-F12 later matching rules win and bounds are inclusive', () => {
  const rules = parseRules([
    { maxWidth: 600, size: 'sm' },
    { minWidth: 600, maxWidth: 900, size: 'lg' },
    { minWidth: 1200, hidden: true },
  ]);
  expect(resolveResponsive(rules, 600)).toEqual({ size: 'lg', hidden: false });
  expect(resolveResponsive(rules, 400)).toEqual({ size: 'sm', hidden: false });
  expect(resolveResponsive(rules, 1000)).toEqual({ hidden: false });
  expect(resolveResponsive(rules, 1300)).toEqual({ hidden: true });
});

test('BACK-A03-F12 changes size and position by viewport width on resize', async () => {
  const rules = [{ maxWidth: 600, size: 'sm', position: 'bottom' }];
  width(500);
  const el = await add({ size: 'lg', responsive: JSON.stringify(rules) });
  expect(el.getAttribute('data-size')).toBe('sm');
  expect(el.getAttribute('data-position')).toBe('bottom');
  expect(el.size).toBe('lg');
  width(1000);
  window.dispatchEvent(new Event('resize'));
  await frame();
  expect(el.getAttribute('data-size')).toBe('lg');
  expect(el.getAttribute('data-position')).toBe('bottom-end');
});

test('BACK-A03-F12 hides on wide screens with the reason responsive, and visible still wins', async () => {
  width(1400);
  const el = new WarBackToTop();
  el.responsive = [{ minWidth: 1200, hidden: true }];
  document.body.append(el);
  await el.updateComplete;
  await frame();
  const log: string[] = [];
  el.addEventListener('war-visibility-change', (event) =>
    log.push((event as CustomEvent<{ reason: string }>).detail.reason),
  );
  await scrollTo(900);
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('responsive');
  width(800);
  window.dispatchEvent(new Event('resize'));
  await frame();
  expect(el.shown).toBe(true);
  expect(log).toEqual(['threshold']);
  width(1400);
  el.show();
  expect(el.reason).toBe('manual');
});
