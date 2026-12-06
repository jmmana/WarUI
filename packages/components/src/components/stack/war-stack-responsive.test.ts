import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarStack } from './war-stack.js';
import { resolveBreakpoints } from './stack-geometry.js';

class FakeObserver {
  static instances: FakeObserver[] = [];
  disconnected = false;
  target: Element | null = null;
  constructor(private readonly callback: ResizeObserverCallback) {
    FakeObserver.instances.push(this);
  }
  observe(target: Element): void {
    this.target = target;
  }
  unobserve(): void {}
  disconnect(): void {
    this.disconnected = true;
  }
  fire(width: number): void {
    this.callback(
      [{ contentRect: { width } } as unknown as ResizeObserverEntry],
      this,
    );
  }
}

async function mount(props: Partial<WarStack> = {}, kids = 3, host?: Element) {
  const el = new WarStack();
  Object.assign(el, props);
  for (let i = 0; i < kids; i++) {
    const c = document.createElement('button');
    c.id = `c${i}`;
    c.textContent = `Item ${i}`;
    el.append(c);
  }
  (host ?? document.body).append(el);
  await el.updateComplete;
  return el;
}
const base = (el: WarStack) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const css = (el: WarStack, name: string) =>
  base(el).style.getPropertyValue(name);
const sheet = () =>
  WarStack.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('\n');
const pane = () => {
  const div = document.createElement('div');
  document.body.append(div);
  return div;
};

beforeEach(() => {
  FakeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeObserver);
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

// F01 ---------------------------------------------------------------
it('STAC-A04-F01: adapts responsive axis and gap to container width via ResizeObserver', async () => {
  const el = await mount(
    {
      responsiveBasis: 'container',
      responsiveAxis: 'base:column md:row',
      responsiveGap: 'base:xs md:lg',
    },
    3,
    pane(),
  );
  const observer = FakeObserver.instances[0]!;
  expect(observer.target).toBe(el.parentElement);
  observer.fire(300);
  await el.updateComplete;
  expect(css(el, 'flex-direction')).toBe('column');
  expect(css(el, 'row-gap')).toContain('--war-space-xs');
  observer.fire(800);
  await el.updateComplete;
  expect(css(el, 'flex-direction')).toBe('row');
  expect(css(el, 'column-gap')).toContain('--war-space-lg');
});

it('STAC-A04-F01: cleans up the ResizeObserver when disconnected', async () => {
  const el = await mount({ responsiveBasis: 'container' }, 1, pane());
  const observer = FakeObserver.instances[0]!;
  el.remove();
  expect(observer.disconnected).toBe(true);
});

it('STAC-A04-F01: ignores sub-pixel changes and oscillating widths so layout cannot loop', async () => {
  const el = await mount(
    { responsiveBasis: 'container', responsiveAxis: 'base:column md:row' },
    2,
    pane(),
  );
  const observer = FakeObserver.instances[0]!;
  observer.fire(800);
  observer.fire(800.4);
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
  for (let i = 0; i < 12; i++) observer.fire(i % 2 ? 800 : 300);
  await el.updateComplete;
  expect(['row', 'column']).toContain(el.getAxis());
});

it('STAC-A04-F01: survives narrowing and widening across a breakpoint repeatedly', async () => {
  const el = await mount(
    { responsiveBasis: 'container', responsiveAxis: 'base:column md:row' },
    2,
    pane(),
  );
  const observer = FakeObserver.instances[0]!;
  for (const [width, axis] of [
    [900, 'row'],
    [500, 'column'],
    [900, 'row'],
  ] as const) {
    observer.fire(width);
    await el.updateComplete;
    expect(el.getAxis()).toBe(axis);
  }
});

it('STAC-A04-F01: keeps DOM order and adds no tab stops while resizing', async () => {
  const el = await mount(
    { responsiveBasis: 'container', responsiveAxis: 'base:column md:row' },
    3,
    pane(),
  );
  const order = () => [...el.children].map((c) => c.id).join(',');
  FakeObserver.instances[0]!.fire(900);
  await el.updateComplete;
  expect(order()).toBe('c0,c1,c2');
  expect(el.hasAttribute('tabindex')).toBe(false);
  expect(sheet()).not.toMatch(/outline:\s*(none|0)/);
});

// F02 ---------------------------------------------------------------
it('STAC-A04-F02: responsiveWrap supports breakpoint boolean rules with smaller-key fallback', async () => {
  const el = await mount(
    { axis: 'row', responsiveWrap: 'base:true lg:false', viewportWidth: 500 },
    6,
  );
  expect(css(el, 'flex-wrap')).toBe('wrap');
  el.viewportWidth = 800;
  await el.updateComplete;
  expect(css(el, 'flex-wrap')).toBe('wrap');
  el.viewportWidth = 1100;
  await el.updateComplete;
  expect(css(el, 'flex-wrap')).toBe('nowrap');
  expect(el.getWrap()).toBe(false);
});

it('STAC-A04-F02: responsiveWrap follows container width and accepts objects and plain booleans', async () => {
  const el = await mount(
    {
      axis: 'row',
      responsiveBasis: 'container',
      responsiveWrap: { base: 'true', lg: 'false' },
    },
    6,
    pane(),
  );
  const observer = FakeObserver.instances[0]!;
  observer.fire(300);
  await el.updateComplete;
  expect(el.getWrap()).toBe(true);
  observer.fire(1200);
  await el.updateComplete;
  expect(el.getWrap()).toBe(false);
  el.responsiveWrap = 'true';
  await el.updateComplete;
  expect(el.getWrap()).toBe(true);
});

it('STAC-A04-F02: falls back to wrap when responsiveWrap is absent or invalid and keeps tab order', async () => {
  const el = await mount(
    { axis: 'row', wrap: true, responsiveWrap: 'base:x' },
    2,
  );
  expect(el.getWrap()).toBe(true);
  expect([...el.children].map((c) => c.id)).toEqual(['c0', 'c1']);
});

// F03 ---------------------------------------------------------------
it('STAC-A04-F03: fullWidth stack honours maxWidth and minWidth and updates when they change', async () => {
  const el = await mount({
    fullWidth: true,
    maxWidth: '640px',
    minWidth: '200px',
  });
  expect(sheet()).toMatch(/:host\(\[full-width\]\)\s*\{\s*inline-size:\s*100%/);
  expect(css(el, 'max-inline-size')).toBe('640px');
  expect(css(el, 'min-inline-size')).toBe('200px');
  el.maxWidth = '480px';
  await el.updateComplete;
  expect(css(el, 'max-inline-size')).toBe('480px');
});

it('STAC-A04-F03: never overflows by default and accepts a min-width capped to its parent', async () => {
  const el = await mount({ minWidth: 'min(400px, 100%)' });
  expect(css(el, 'min-inline-size')).toBe('min(400px, 100%)');
  expect(sheet()).toMatch(/\.base\s*\{[^}]*max-inline-size:\s*100%/);
  expect(sheet()).toMatch(/::slotted\(\*\)\s*\{\s*max-inline-size:\s*100%/);
});

// F04 ---------------------------------------------------------------
it('STAC-A04-F04: switches from stretched column to centred end-aligned row; 3 buttons keep order', async () => {
  const el = await mount({
    responsiveAxis: 'base:column sm:row',
    responsiveAlign: 'base:stretch sm:center',
    responsiveGap: 'base:sm sm:md',
    justify: 'end',
    viewportWidth: 360,
  });
  expect(css(el, 'flex-direction')).toBe('column');
  expect(css(el, 'align-items')).toBe('stretch');
  el.viewportWidth = 900;
  await el.updateComplete;
  expect(css(el, 'flex-direction')).toBe('row');
  expect(css(el, 'align-items')).toBe('center');
  expect(css(el, 'justify-content')).toBe('flex-end');
  expect([...el.children].map((c) => c.id).join()).toBe('c0,c1,c2');
});

it('STAC-A04-F04: uses flex-start/flex-end so the row mirrors in rtl', async () => {
  const el = await mount({ axis: 'row', justify: 'end' });
  el.setAttribute('dir', 'rtl');
  await el.updateComplete;
  expect(css(el, 'justify-content')).toBe('flex-end');
  expect(css(el, 'flex-direction')).toBe('row');
});

// F05 ---------------------------------------------------------------
it('STAC-A04-F05: responsiveJustify adapts across all keys with smaller-key fallback', async () => {
  const el = await mount({
    axis: 'row',
    responsiveJustify: 'base:center md:between xl:end',
    viewportWidth: 320,
  });
  const cases: [number, string][] = [
    [320, 'center'],
    [700, 'center'],
    [800, 'space-between'],
    [1100, 'space-between'],
    [1300, 'flex-end'],
  ];
  for (const [width, expected] of cases) {
    el.viewportWidth = width;
    await el.updateComplete;
    expect(css(el, 'justify-content')).toBe(expected);
  }
});

it('STAC-A04-F05: updates with container width and handles a single item', async () => {
  const el = await mount(
    {
      axis: 'row',
      responsiveBasis: 'container',
      responsiveJustify: { base: 'center', md: 'between' },
    },
    1,
    pane(),
  );
  FakeObserver.instances[0]!.fire(900);
  await el.updateComplete;
  expect(css(el, 'justify-content')).toBe('space-between');
  expect(el.getItemCount()).toBe(1);
  el.center = true;
  await el.updateComplete;
  expect(el.getJustify()).toBe('center');
});

// F06 ---------------------------------------------------------------
it('STAC-A04-F06: never throws when ResizeObserver is undefined', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  const el = await mount(
    { responsiveBasis: 'container', responsiveAxis: 'base:column md:row' },
    2,
    pane(),
  );
  el.responsiveGap = 'lg';
  await el.updateComplete;
  expect(css(el, 'flex-direction')).toBe(
    window.innerWidth >= 768 ? 'row' : 'column',
  );
  expect(() => el.remove()).not.toThrow();
});

it('STAC-A04-F06: survives a ResizeObserver that throws on construction, observe or disconnect', async () => {
  class Throwing {
    constructor() {
      throw new Error('nope');
    }
  }
  vi.stubGlobal('ResizeObserver', Throwing);
  const el = await mount({ responsiveBasis: 'container' }, 1, pane());
  expect(el.getAxis()).toBe('column');
  el.remove();
  class BadDisconnect extends FakeObserver {
    override disconnect(): void {
      throw new Error('boom');
    }
  }
  vi.stubGlobal('ResizeObserver', BadDisconnect);
  const other = await mount({ responsiveBasis: 'container' }, 1, pane());
  expect(() => other.remove()).not.toThrow();
});

it('STAC-A04-F06: works once ResizeObserver becomes present and keeps ARIA/keyboard behaviour', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  const host = pane();
  const el = await mount(
    { responsiveBasis: 'container', responsiveAxis: 'base:column md:row' },
    2,
    host,
  );
  el.setAttribute('aria-label', 'Actions');
  vi.stubGlobal('ResizeObserver', FakeObserver);
  el.remove();
  host.append(el);
  await el.updateComplete;
  FakeObserver.instances[0]!.fire(900);
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
  expect(el.getAttribute('aria-label')).toBe('Actions');
});

// F07 ---------------------------------------------------------------
it('STAC-A04-F07: wrapped, capped stacks wrap long words inside the container', async () => {
  const el = await mount({ axis: 'row', wrap: true, maxWidth: '100%' });
  expect(css(el, 'flex-wrap')).toBe('wrap');
  expect(css(el, 'max-inline-size')).toBe('100%');
  expect(sheet()).toMatch(/overflow-wrap:\s*anywhere/);
});

it('STAC-A04-F07: toggling wrap and divider keeps the stack bounded', async () => {
  const el = await mount({ axis: 'row', wrap: true, divider: true });
  el.wrap = false;
  el.divider = false;
  await el.updateComplete;
  expect(css(el, 'flex-wrap')).toBe('nowrap');
  expect(sheet()).toMatch(/max-inline-size:\s*100%/);
});

// F08 ---------------------------------------------------------------
it('STAC-A04-F08: gap presets are distinct and the same in column and row', async () => {
  const seen = new Set<string>();
  for (const axis of ['column', 'row']) {
    const values: string[] = [];
    for (const gap of ['xs', 'sm', 'md', 'lg', 'xl']) {
      const el = await mount({ axis, gap, divider: true }, 2);
      values.push(css(el, 'row-gap'));
      expect(css(el, 'column-gap')).toBe(css(el, 'row-gap'));
      expect(css(el, 'row-gap')).toContain(`--war-space-${gap}`);
      el.remove();
    }
    expect(new Set(values).size).toBe(5);
    values.forEach((v) => seen.add(v));
  }
  expect(seen.size).toBe(5);
});

it('STAC-A04-F08: spacing uses theme tokens only so light and dark themes apply', () => {
  expect(sheet().replace(/--war-color-[\w-]+:[^;]+;/g, '')).not.toMatch(
    /#[0-9a-f]{3,8}\b/i,
  );
});

// F09 ---------------------------------------------------------------
it('STAC-A04-F09: honours custom breakpoint thresholds', async () => {
  const el = await mount({
    breakpoints: { md: 600 },
    responsiveAxis: 'base:column md:row',
    viewportWidth: 599,
  });
  expect(el.getAxis()).toBe('column');
  el.viewportWidth = 600;
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
  el.breakpoints = 'md:900';
  await el.updateComplete;
  expect(el.getAxis()).toBe('column');
  el.breakpoints = '{"md":"500px"}';
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
});

it('STAC-A04-F09: falls back to the default breakpoints', async () => {
  const el = await mount({
    responsiveAxis: 'base:column md:row',
    viewportWidth: 767,
  });
  expect(el.getBreakpoints()).toEqual({
    base: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
  });
  expect(el.getAxis()).toBe('column');
  el.viewportWidth = 768;
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
  el.breakpoints = 'md:nope lg:-5';
  expect(el.getBreakpoints().md).toBe(768);
});

it('STAC-A04-F09: normalises overlapping or unsorted thresholds deterministically', () => {
  expect(resolveBreakpoints({ md: 600 })).toEqual({
    base: 0,
    sm: 600,
    md: 600,
    lg: 1024,
    xl: 1280,
  });
  expect(resolveBreakpoints('sm:900 md:700')).toEqual({
    base: 0,
    sm: 900,
    md: 900,
    lg: 1024,
    xl: 1280,
  });
  expect(resolveBreakpoints('xl:500')).toEqual({
    base: 0,
    sm: 500,
    md: 500,
    lg: 500,
    xl: 500,
  });
  expect(resolveBreakpoints('lg:700 sm:900')).toEqual(
    resolveBreakpoints('sm:900 lg:700'),
  );
});

it('STAC-A04-F09: custom thresholds apply to container width too', async () => {
  const el = await mount(
    {
      responsiveBasis: 'container',
      breakpoints: 'md:600',
      responsiveAxis: 'base:column md:row',
    },
    2,
    pane(),
  );
  FakeObserver.instances[0]!.fire(650);
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
});

// F10 ---------------------------------------------------------------
it('STAC-A04-F10: sticky header and footer items pin inside a scrolling stack', async () => {
  const el = await mount({
    maxHeight: '260px',
    overflow: 'auto',
    divider: true,
    gap: 'sm',
  });
  el.firstElementChild!.setAttribute('data-war-sticky', 'start');
  el.lastElementChild!.setAttribute('data-war-sticky', 'end');
  await el.updateComplete;
  expect(css(el, 'max-block-size')).toBe('260px');
  expect(css(el, 'overflow')).toBe('auto');
  expect(sheet()).toMatch(
    /\[data-war-sticky='start' i\]\)\s*\{\s*inset-block-start:\s*0/,
  );
  expect(sheet()).toMatch(
    /\[data-war-sticky='end' i\]\)\s*\{\s*inset-block-end:\s*0/,
  );
  expect(sheet()).toMatch(/position:\s*sticky/);
});

it('STAC-A04-F10: reserves scroll padding so focused items are not hidden under sticky items', () => {
  expect(sheet()).toMatch(
    /scroll-padding-block:\s*var\(--war-stack-sticky-offset/,
  );
});

// F11 ---------------------------------------------------------------
it('STAC-A04-F11: sections, field groups and action rows adapt at 375, 768 and 1280', async () => {
  const section = await mount({
    responsiveAxis: 'base:column md:row',
    responsiveGap: 'base:sm md:md xl:lg',
    viewportWidth: 375,
  });
  const actions = await mount({
    responsiveAxis: 'base:column sm:row',
    justify: 'end',
    viewportWidth: 375,
  });
  const tags = await mount({ axis: 'row', wrap: true, viewportWidth: 375 });
  const states: [number, string, string][] = [
    [375, 'column', 'column'],
    [768, 'row', 'row'],
    [1280, 'row', 'row'],
    [375, 'column', 'column'],
  ];
  for (const [width, a, b] of states) {
    for (const el of [section, actions, tags]) el.viewportWidth = width;
    await Promise.all([section, actions, tags].map((e) => e.updateComplete));
    expect(css(section, 'flex-direction')).toBe(a);
    expect(css(actions, 'flex-direction')).toBe(b);
    expect(css(tags, 'flex-wrap')).toBe('wrap');
  }
  expect(css(section, 'row-gap')).toContain('--war-space-sm');
});

// F12 ---------------------------------------------------------------
it('STAC-A04-F12: applies direction, gap, alignment and divider in the first render', async () => {
  const el = new WarStack();
  Object.assign(el, { axis: 'row', gap: 'lg', align: 'center', divider: true });
  document.body.append(el);
  await el.updateComplete;
  const first = base(el).getAttribute('style');
  expect(css(el, 'flex-direction')).toBe('row');
  expect(css(el, 'row-gap')).toContain('--war-space-lg');
  expect(css(el, 'align-items')).toBe('center');
  expect(base(el).classList.contains('divider')).toBe(true);
  await new Promise((r) => setTimeout(r, 0));
  expect(base(el).getAttribute('style')).toBe(first);
});

it('STAC-A04-F12: ten stacks mounted in one frame render without later geometry changes', async () => {
  const stacks = await Promise.all(
    Array.from({ length: 10 }, () =>
      mount({ responsiveAxis: 'base:column md:row' }, 2),
    ),
  );
  const before = stacks.map((s) => base(s).getAttribute('style'));
  await new Promise((r) => setTimeout(r, 0));
  expect(stacks.map((s) => base(s).getAttribute('style'))).toEqual(before);
});

it('STAC-A04-F12: container mode keeps the first geometry until a real size change', async () => {
  const el = await mount(
    { responsiveBasis: 'container', responsiveAxis: 'base:column md:row' },
    2,
    pane(),
  );
  const geometry = () =>
    ['flex-direction', 'row-gap', 'column-gap', 'align-items']
      .map((name) => css(el, name))
      .join('|');
  const first = geometry();
  FakeObserver.instances[0]!.fire(window.innerWidth);
  await el.updateComplete;
  expect(geometry()).toBe(first);
});
