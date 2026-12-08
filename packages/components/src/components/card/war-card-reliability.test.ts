import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { WarCard } from './war-card.js';
import { WarCardGroup } from './war-card-group.js';
import { virtualWindow } from './card-group.js';
import { cardServerMarkup } from './card-integration.js';
import { findByTestId } from './card-reliability.js';

// Everything here counts renders, updates, observers, listeners and calls.
// Nothing reads a wall clock, so the suite cannot flake under CI load.

// ---- fakes ----

let frames: Array<() => void> = [];
const runFrames = (): void => {
  const batch = frames;
  frames = [];
  for (const frame of batch) frame();
};

class FakeAnimation {
  static all: FakeAnimation[] = [];
  onfinish: (() => void) | null = null;
  oncancel: (() => void) | null = null;
  cancelled = false;
  constructor(readonly keyframes: Keyframe[]) {
    FakeAnimation.all.push(this);
  }
  cancel(): void {
    this.cancelled = true;
    this.oncancel?.();
  }
  finish(): void {
    this.onfinish?.();
  }
}

const trace: string[] = [];
function stubAnimation(): void {
  FakeAnimation.all = [];
  trace.length = 0;
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    writable: true,
    value(keyframes: Keyframe[]) {
      trace.push('write');
      return new FakeAnimation(keyframes);
    },
  });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(120);
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(() => {
    trace.push('read');
    return 120;
  });
}

class FakeObserver {
  static created = 0;
  static disconnected = 0;
  static all: FakeObserver[] = [];
  observed = 0;
  constructor(readonly callback: (entries: unknown[]) => void) {
    FakeObserver.created += 1;
    FakeObserver.all.push(this);
  }
  observe(): void {
    this.observed += 1;
  }
  unobserve(): void {}
  disconnect(): void {
    FakeObserver.disconnected += 1;
  }
}
class FakeResize extends FakeObserver {}
class FakeIntersection extends FakeObserver {}
const resizes = (): FakeObserver[] =>
  FakeObserver.all.filter((o) => o instanceof FakeResize);
const intersections = (): FakeObserver[] =>
  FakeObserver.all.filter((o) => o instanceof FakeIntersection);
function stubObservers(): void {
  FakeObserver.created = 0;
  FakeObserver.disconnected = 0;
  FakeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeResize);
  vi.stubGlobal('IntersectionObserver', FakeIntersection);
}

/** A MutationObserver that refuses to watch cards (everything else keeps working). */
function stubBrokenMutation(): void {
  const Real = MutationObserver;
  vi.stubGlobal(
    'MutationObserver',
    class extends Real {
      override observe(target: Node, options?: MutationObserverInit): void {
        if (target instanceof WarCard && options?.childList)
          throw new Error('restricted');
        super.observe(target, options);
      }
    },
  );
}

beforeEach(() => {
  frames = [];
  WarCard.scheduling.frame = (callback) => {
    frames.push(callback);
    return () => {
      frames = frames.filter((frame) => frame !== callback);
    };
  };
});

afterEach(() => {
  document.body.innerHTML = '';
  WarCard.resetReliability();
  setDevMode(false);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  delete (Element.prototype as { animate?: unknown }).animate;
});

async function add(
  attrs: Record<string, string | boolean> = {},
  inner = '<p>Body text</p>',
  parent: Element | ShadowRoot = document.body,
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs))
    el.setAttribute(k, v === true ? '' : String(v));
  el.innerHTML = inner;
  parent.append(el);
  await el.updateComplete;
  return el;
}

const part = (el: WarCard, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);
const live = (el: WarCard): string =>
  el.shadowRoot!.querySelector('.sr-only')!.textContent ?? '';
const events = (
  el: Element,
  name: string,
): Array<CustomEvent<Record<string, unknown>>> => {
  const seen: Array<CustomEvent<Record<string, unknown>>> = [];
  el.addEventListener(name, (e) =>
    seen.push(e as CustomEvent<Record<string, unknown>>),
  );
  return seen;
};
const settle = async (el: WarCard): Promise<void> => {
  await el.updateComplete;
  await Promise.resolve();
  await el.updateComplete;
};
function stubMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', () => ({ matches: reduce }));
}

// ---- F01 lightweight initial render ----

test('CARD-A11-F01: creating a collapsed card renders at most twice and reads no layout', async () => {
  const cards: WarCard[] = [];
  for (let i = 0; i < 50; i++)
    cards.push(await add({ collapsible: true, heading: `Q${i}` }));
  for (const card of cards) {
    // One render for the content and at most one more when the message catalogue arrives.
    expect(card.perf.updates).toBeLessThanOrEqual(2);
    expect(card.perf.renders).toBe(card.perf.updates);
    expect(card.perf.layoutReads).toBe(0);
  }
});

test('CARD-A11-F01: a collapsed card holds a single observer and creates no size or viewport observer', async () => {
  stubObservers();
  const card = await add({ collapsible: true, heading: 'FAQ' });
  expect(card.resources.observers).toBe(1);
  expect(FakeObserver.created).toBe(0);
});

test('CARD-A11-F01: an expanded body is paid for only when shown', async () => {
  const card = await add(
    { collapsible: true, 'lazy-content': true, heading: 'FAQ' },
    '<img data-lazy-src="/big.png" alt="">',
  );
  const renders = card.perf.renders;
  expect(card.contentState).toBe('deferred');
  expect(part(card, 'body')!.querySelector('slot')).toBeNull();
  card.expand();
  await settle(card);
  expect(card.perf.renders).toBe(renders + 1);
  expect(part(card, 'body')!.querySelector('slot')).not.toBeNull();
});

test('CARD-A11-F01: creation forces no synchronous layout', async () => {
  const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get');
  const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get');
  const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect');
  const card = await add({ heading: 'Plain' });
  await settle(card);
  expect(width).not.toHaveBeenCalled();
  expect(height).not.toHaveBeenCalled();
  expect(rect).not.toHaveBeenCalled();
});

test('CARD-A11-F01: the lightweight render keeps the required ARIA attributes', async () => {
  const card = await add({ collapsible: true, heading: 'FAQ' });
  const toggle = part(card, 'toggle')!;
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(toggle.getAttribute('aria-controls')).toBe(part(card, 'body')!.id);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(true);
});

// ---- F02 efficient expand/collapse scheduling ----

test('CARD-A11-F02: many simultaneous expands share one frame', async () => {
  stubAnimation();
  stubMotion(false);
  const cards: WarCard[] = [];
  for (let i = 0; i < 20; i++)
    cards.push(await add({ collapsible: true, 'animate-expand': true }));
  for (const card of cards) card.expand();
  for (const card of cards) await settle(card);
  expect(frames.length).toBe(1);
  runFrames();
  const stats = WarCard.scheduling.stats;
  expect(stats.flushes).toBe(1);
  expect(stats.jobs).toBe(20);
  expect(FakeAnimation.all.length).toBe(20);
});

test('CARD-A11-F02: a batch reads every body before it writes any animation', async () => {
  stubAnimation();
  stubMotion(false);
  const cards: WarCard[] = [];
  for (let i = 0; i < 5; i++)
    cards.push(await add({ collapsible: true, 'animate-expand': true }));
  for (const card of cards) card.expand();
  for (const card of cards) await settle(card);
  trace.length = 0;
  runFrames();
  expect(trace).toEqual([
    ...Array<string>(5).fill('read'),
    ...Array<string>(5).fill('write'),
  ]);
});

test('CARD-A11-F02: a collapse interrupts a running expand and the body hides when it ends', async () => {
  stubAnimation();
  stubMotion(false);
  const card = await add({ collapsible: true, 'animate-expand': true });
  card.expand();
  await settle(card);
  runFrames();
  const first = FakeAnimation.all[0]!;
  card.collapse();
  await settle(card);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(false);
  runFrames();
  expect(first.cancelled).toBe(true);
  expect(FakeAnimation.all.length).toBe(2);
  FakeAnimation.all[1]!.finish();
  await settle(card);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(true);
});

test('CARD-A11-F02: reduced motion schedules no animation and no frame', async () => {
  stubAnimation();
  stubMotion(true);
  const card = await add({ collapsible: true, 'animate-expand': true });
  card.expand();
  await settle(card);
  expect(frames.length).toBe(0);
  expect(FakeAnimation.all.length).toBe(0);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(false);
});

test('CARD-A11-F02: the announcement is written in the update, not after the frame', async () => {
  stubAnimation();
  stubMotion(false);
  const card = await add({
    collapsible: true,
    'animate-expand': true,
    heading: 'FAQ',
    'announce-changes': true,
  });
  card.expand();
  await settle(card);
  expect(live(card)).toContain('FAQ');
  expect(frames.length).toBe(1);
});

// ---- F03 memory cleanup ----

async function busyCard(): Promise<WarCard> {
  return add(
    {
      collapsible: true,
      expanded: true,
      'observe-size': true,
      'lazy-content': true,
      'release-content': true,
      'animate-expand': true,
      'announce-delay': '50',
      'announce-changes': true,
      'collect-metrics': true,
      heading: 'Busy',
    },
    '<img data-lazy-src="/a.png" alt="">',
  );
}

test('CARD-A11-F03: every observer is disconnected when the card leaves', async () => {
  stubObservers();
  const card = await busyCard();
  const before = FakeObserver.created;
  expect(before).toBeGreaterThan(0);
  card.remove();
  expect(FakeObserver.disconnected).toBe(FakeObserver.created);
  expect(card.resources.observers).toBe(0);
});

test('CARD-A11-F03: listeners added by the card are all removed', async () => {
  const added = new Map<string, number>();
  const key = (type: string, options: unknown): string =>
    `${type}:${typeof options === 'boolean' ? options : !!(options as AddEventListenerOptions | undefined)?.capture}`;
  const track = (target: EventTarget): void => {
    const add = target.addEventListener.bind(target);
    const remove = target.removeEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation((t, l, o) => {
      added.set(key(t, o), (added.get(key(t, o)) ?? 0) + 1);
      add(t, l, o);
    });
    vi.spyOn(target, 'removeEventListener').mockImplementation((t, l, o) => {
      added.set(key(t, o), (added.get(key(t, o)) ?? 0) - 1);
      remove(t, l, o);
    });
  };
  const card = new WarCard();
  track(card);
  track(window);
  document.body.append(card);
  await card.updateComplete;
  expect(card.resources.listeners).toBeGreaterThan(10);
  card.remove();
  expect([...added.values()].filter((n) => n !== 0)).toEqual([]);
  expect(card.resources.listeners).toBe(0);
});

test('CARD-A11-F03: timers are cleared on disconnect', async () => {
  vi.useFakeTimers();
  const card = await busyCard();
  card.collapse();
  card.expand();
  await settle(card);
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  card.remove();
  expect(vi.getTimerCount()).toBe(0);
  expect(card.resources.timers).toBe(0);
});

test('CARD-A11-F03: cached geometry is discarded and realised content is kept', async () => {
  stubObservers();
  const card = await busyCard();
  resizes()[0]!.callback([{ contentRect: { width: 321, height: 80 } }]);
  expect(card.size).toEqual({ width: 321, height: 80 });
  expect(card.resources.cached).toBeGreaterThan(0);
  card.remove();
  expect(card.size).toBeUndefined();
  expect(card.resources).toEqual({
    timers: 0,
    observers: 0,
    listeners: 0,
    scheduled: 0,
    cached: 1,
  });
});

test('CARD-A11-F03: disconnecting during an animation cancels it and leaves nothing scheduled', async () => {
  stubAnimation();
  stubMotion(false);
  const card = await add({ collapsible: true, 'animate-expand': true });
  card.expand();
  await settle(card);
  runFrames();
  const animation = FakeAnimation.all[0]!;
  card.remove();
  expect(animation.cancelled).toBe(true);
  expect(card.resources.scheduled).toBe(0);
  expect(WarCard.scheduling.active).toBe(0);
});

test('CARD-A11-F03: a card that never connected disconnects without throwing, and no live region or focus trap is left', async () => {
  expect(() => new WarCard().disconnectedCallback()).not.toThrow();
  const card = await add({ collapsible: true, heading: 'FAQ' });
  card.expand();
  await settle(card);
  card.remove();
  expect(document.querySelectorAll('[aria-live],[role="status"]').length).toBe(
    0,
  );
  expect(document.activeElement).toBe(document.body);
});

// ---- F04 size observation ----

test('CARD-A11-F04: size notifications are collected, not applied one by one', async () => {
  stubObservers();
  const card = await add({ 'observe-size': true });
  const seen = events(card, 'war-size-change');
  const callback = resizes()[0]!.callback;
  for (let width = 100; width < 110; width++)
    callback([{ contentRect: { width, height: 50 } }]);
  await Promise.resolve();
  expect(card.perf.resizeEvents).toBe(10);
  expect(card.perf.resizeHandled).toBe(2);
  expect(seen.length).toBe(2);
  expect(card.size).toEqual({ width: 109, height: 50 });
});

test('CARD-A11-F04: an unchanged size is ignored, which stops feedback loops', async () => {
  stubObservers();
  const card = await add({ 'observe-size': true });
  const seen = events(card, 'war-size-change');
  const callback = resizes()[0]!.callback;
  callback([{ contentRect: { width: 200, height: 50 } }]);
  await Promise.resolve();
  callback([{ contentRect: { width: 200.4, height: 50 } }]);
  await Promise.resolve();
  expect(seen.length).toBe(1);
});

test('CARD-A11-F04: a collapsed card does not observe and a disconnected one stops', async () => {
  stubObservers();
  const card = await add({ collapsible: true, 'observe-size': true });
  expect(resizes().length).toBe(0);
  card.expand();
  await settle(card);
  expect(resizes().length).toBe(1);
  card.collapse();
  await settle(card);
  expect(card.resources.observers).toBe(1); // the mutation observer only
  expect(FakeObserver.disconnected).toBe(1);
  card.expand();
  await settle(card);
  card.remove();
  expect(FakeObserver.disconnected).toBe(FakeObserver.created);
});

test('CARD-A11-F04: a card without size needs creates no size observer', async () => {
  stubObservers();
  await add({ heading: 'Plain' });
  expect(resizes().length).toBe(0);
});

test('CARD-A11-F04: without ResizeObserver a window resize listener takes over and is removed on disconnect', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  const card = await add({ 'observe-size': true });
  const seen = events(card, 'war-size-change');
  const before = card.resources.listeners;
  window.dispatchEvent(new Event('resize'));
  await Promise.resolve();
  expect(seen.length).toBe(1);
  card.remove();
  expect(card.resources.listeners).toBe(0);
  expect(before).toBeGreaterThan(0);
});

test('CARD-A11-F04: a size change that hides the media does not suppress the expand announcement', async () => {
  stubObservers();
  const card = await add(
    {
      collapsible: true,
      expanded: true,
      heading: 'FAQ',
      'media-hide-below': '300',
      'announce-changes': true,
    },
    '<img slot="media" alt="x">',
  );
  resizes()[0]!.callback([{ contentRect: { width: 100, height: 40 } }]);
  await settle(card);
  expect(part(card, 'media')).toBeNull();
  card.collapse();
  await settle(card);
  expect(live(card)).toContain('FAQ');
});

// ---- F05 lazy content ----

const lazyImage = '<img data-lazy-src="/hero.png" alt="Hero">';

test('CARD-A11-F05: collapsed and off-screen content is not initialised', async () => {
  stubObservers();
  const card = await add(
    { collapsible: true, 'lazy-content': true },
    lazyImage,
  );
  const img = card.querySelector('img')!;
  expect(img.hasAttribute('src')).toBe(false);
  expect(card.contentState).toBe('deferred');
  expect(card.getAttribute('data-content')).toBe('deferred');
});

test('CARD-A11-F05: expanding realises the content and fires one event', async () => {
  stubObservers();
  const card = await add(
    { collapsible: true, 'lazy-content': true },
    lazyImage,
  );
  const seen = events(card, 'war-content-state-change');
  card.expand();
  await settle(card);
  expect(card.querySelector('img')!.getAttribute('src')).toBe('/hero.png');
  expect(card.contentState).toBe('ready');
  expect(seen.map((e) => e.detail)).toEqual([{ state: 'ready' }]);
});

test('CARD-A11-F05: approaching the viewport realises the content and announces it', async () => {
  stubObservers();
  const card = await add(
    { 'lazy-content': true, heading: 'Gallery' },
    lazyImage,
  );
  expect(card.querySelector('img')!.hasAttribute('src')).toBe(false);
  intersections()[0]!.callback([{ isIntersecting: true }]);
  await settle(card);
  expect(card.querySelector('img')!.getAttribute('src')).toBe('/hero.png');
  expect(live(card)).toBe('Gallery: content loaded');
});

test('CARD-A11-F05: release-content gives the content up again after a collapse, one frame later', async () => {
  stubObservers();
  const card = await add(
    { collapsible: true, 'lazy-content': true, 'release-content': true },
    lazyImage,
  );
  card.expand();
  await settle(card);
  card.collapse();
  await settle(card);
  expect(card.querySelector('img')!.hasAttribute('src')).toBe(true);
  runFrames();
  await settle(card);
  expect(card.querySelector('img')!.hasAttribute('src')).toBe(false);
  expect(card.contentState).toBe('deferred');
});

test('CARD-A11-F05: a quick collapse and expand does not reload the content', async () => {
  stubObservers();
  const card = await add(
    { collapsible: true, 'lazy-content': true, 'release-content': true },
    lazyImage,
  );
  const seen = events(card, 'war-content-state-change');
  card.expand();
  await settle(card);
  card.collapse();
  await settle(card);
  card.expand();
  await settle(card);
  runFrames();
  await settle(card);
  expect(seen.length).toBe(1);
  expect(card.contentState).toBe('ready');
});

test('CARD-A11-F05: unsafe URLs are never applied and a failed load is reported', async () => {
  stubObservers();
  const card = await add(
    { collapsible: true, 'lazy-content': true },
    '<img id="unsafe" data-lazy-src="javascript:alert(1)" alt=""><img id="missing" data-lazy-src="/missing.png" alt="">',
  );
  const errors = events(card, 'war-content-error');
  card.expand();
  await settle(card);
  expect(card.querySelector('#unsafe')!.hasAttribute('src')).toBe(false);
  card.querySelector('#missing')!.dispatchEvent(new Event('error'));
  expect(card.querySelector('#missing')!.getAttribute('data-lazy-state')).toBe(
    'failed',
  );
  expect(errors[0]!.detail.source).toBe('media');
  expect(card.failed).toBe(false);
});

test('CARD-A11-F05: without IntersectionObserver the content is realised at once', async () => {
  vi.stubGlobal('IntersectionObserver', undefined);
  const card = await add({ 'lazy-content': true }, lazyImage);
  await settle(card);
  expect(card.querySelector('img')!.getAttribute('src')).toBe('/hero.png');
});

// ---- F06 test ids ----

test('CARD-A11-F06: data-testid is reflected on the host and the parts get derived ids', async () => {
  const card = await add({
    collapsible: true,
    'data-testid': 'faq',
    heading: 'FAQ',
  });
  expect(card.testId).toBe('faq');
  expect(card.testPart('toggle')!.getAttribute('data-testid')).toBe(
    'faq-toggle',
  );
  expect(card.testPart('body')!.getAttribute('data-testid')).toBe('faq-body');
  card.testId = 'renamed';
  await settle(card);
  expect(card.getAttribute('data-testid')).toBe('renamed');
  expect(card.testPart('toggle')!.getAttribute('data-testid')).toBe(
    'renamed-toggle',
  );
});

test('CARD-A11-F06: part ids can be overridden one by one', async () => {
  const card = await add({
    collapsible: true,
    'data-testid': 'faq',
    heading: 'FAQ',
  });
  card.testIds = { toggle: 'open-faq' };
  await settle(card);
  expect(card.testPart('toggle')!.getAttribute('data-testid')).toBe('open-faq');
  expect(card.testPart('body')!.getAttribute('data-testid')).toBe('faq-body');
});

test('CARD-A11-F06: the expand control and the actions are found and operable by test id', async () => {
  const card = await add(
    { collapsible: true, 'data-testid': 'faq', heading: 'FAQ' },
    '<p>Body</p><button slot="actions">Go</button>',
  );
  const found = WarCard.find('faq')!;
  expect(found).toBe(card);
  findByTestId(card.shadowRoot!, 'faq-toggle')[0]!.click();
  await settle(card);
  expect(card.expanded).toBe(true);
  expect(card.testPart('actions')).not.toBeNull();
});

test('CARD-A11-F06: cards inside shadow roots are found and duplicate ids return every card', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const inside = await add({ 'data-testid': 'dup' }, '', root);
  const outside = await add({ 'data-testid': 'dup' });
  expect(WarCard.findAll('dup')).toEqual([inside, outside]);
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  expect(WarCard.find('dup')).toBe(inside);
  expect(warn).toHaveBeenCalledTimes(1);
});

test('CARD-A11-F06: stripTestIds removes the generated ids and keeps the author host id', async () => {
  const card = await add({
    collapsible: true,
    'data-testid': 'faq',
    heading: 'FAQ',
  });
  WarCard.stripTestIds = true;
  card.requestUpdate();
  await settle(card);
  expect(card.getAttribute('data-testid')).toBe('faq');
  expect(card.testId).toBe('faq');
  expect(card.shadowRoot!.querySelectorAll('[data-testid]').length).toBe(0);
});

test('CARD-A11-F06: test ids add nothing to the accessibility tree', async () => {
  const plain = await add({ collapsible: true, heading: 'FAQ' });
  const tagged = await add({
    collapsible: true,
    heading: 'FAQ',
    'data-testid': 'x',
  });
  const strip = (card: WarCard): unknown => ({
    ...card.getAccessibilitySnapshot(),
    testId: null,
    focusableChildren: card
      .getAccessibilitySnapshot()
      .focusableChildren.map((c) => ({ ...c, testId: null })),
  });
  expect(strip(tagged)).toEqual(strip(plain));
  const ariaOf = (card: WarCard): string[] =>
    [...card.shadowRoot!.querySelectorAll('*')].flatMap((el) =>
      el
        .getAttributeNames()
        .filter((n) => n.startsWith('aria-') || n === 'role'),
    );
  expect(ariaOf(tagged)).toEqual(ariaOf(plain));
});

// ---- F07 error boundary ----

type Internals = { renderCard: () => unknown };

test('CARD-A11-F07: a render error shows the fallback and the page keeps working', async () => {
  const card = await add({ heading: 'Broken' });
  const other = await add({ heading: 'Fine' });
  vi.spyOn(card as unknown as Internals, 'renderCard').mockImplementation(
    () => {
      throw new Error('boom');
    },
  );
  card.requestUpdate();
  await settle(card);
  expect(card.failed).toBe(true);
  expect(part(card, 'fallback')!.getAttribute('role')).toBe('alert');
  expect(part(card, 'fallback')!.textContent).toContain('could not be shown');
  expect(other.failed).toBe(false);
  expect(other.shadowRoot!.querySelector('article')).not.toBeNull();
});

test('CARD-A11-F07: a slotted component can report its failure and the body shows the fallback', async () => {
  const card = await add({ heading: 'Report' }, '<p>Body</p>');
  card.reportContentError(new Error('widget died'));
  await settle(card);
  expect(part(card, 'fallback')).not.toBeNull();
  expect(part(card, 'body')!.querySelector('slot')).toBeNull();
  expect(part(card, 'header')).not.toBeNull();
});

test('CARD-A11-F07: an ErrorEvent from slotted content is caught, a failing image is not a fault', async () => {
  const card = await add(
    { heading: 'Slots' },
    '<p>Body</p><x-widget></x-widget><img alt="">',
  );
  card.querySelector('img')!.dispatchEvent(new Event('error'));
  await settle(card);
  expect(card.failed).toBe(false);
  card
    .querySelector('x-widget')!
    .dispatchEvent(
      new ErrorEvent('error', { error: new Error('x'), message: 'x' }),
    );
  await settle(card);
  expect(card.failed).toBe(true);
});

test('CARD-A11-F07: the fallback text is configurable', async () => {
  const card = await add({ heading: 'T', 'fallback-text': 'Try later' });
  card.reportContentError('nope');
  await settle(card);
  expect(part(card, 'fallback')!.textContent).toContain('Try later');
});

test('CARD-A11-F07: the handlers, the global hook and the event are told once per fault', async () => {
  const card = await add({ heading: 'T' });
  const local = vi.fn();
  const global = vi.fn();
  card.errorHandler = local;
  WarCard.onError = global;
  const seen = events(card, 'war-content-error');
  const error = new Error('once');
  card.reportContentError(error);
  card.reportContentError(error);
  card.reportContentError(error);
  await settle(card);
  expect(local).toHaveBeenCalledTimes(1);
  expect(local).toHaveBeenCalledWith(error, { source: 'content', count: 1 });
  expect(global).toHaveBeenCalledTimes(1);
  expect(seen.length).toBe(1);
  expect(seen[0]!.detail).toEqual({
    source: 'content',
    message: 'once',
    count: 1,
    recoverable: true,
  });
});

test('CARD-A11-F07: a throwing handler cannot break the card', async () => {
  const card = await add({ heading: 'T' });
  card.errorHandler = () => {
    throw new Error('handler bug');
  };
  WarCard.onError = () => {
    throw new Error('global bug');
  };
  expect(() => card.reportContentError('x')).not.toThrow();
  await settle(card);
  expect(card.failed).toBe(true);
});

test('CARD-A11-F07: retry shows the content again and gives up after three failures in a row', async () => {
  const card = await add({ heading: 'T' }, '<p>Body</p>');
  card.reportContentError('first');
  await settle(card);
  part(card, 'retry')!.click();
  await settle(card);
  expect(card.failed).toBe(false);
  expect(part(card, 'body')!.querySelector('slot')).not.toBeNull();
  for (let i = 0; i < 4; i++) {
    card.reportContentError('again');
    await settle(card);
    if (i < 3) {
      card.retry();
      await settle(card);
    }
  }
  expect(card.failed).toBe(true);
  expect(part(card, 'retry')).toBeNull();
  card.retry();
  expect(card.failed).toBe(true);
});

test('CARD-A11-F07: an error during the expand animation is reported and the card still opens', async () => {
  stubAnimation();
  stubMotion(false);
  const card = await add({ collapsible: true, 'animate-expand': true });
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    value() {
      throw new Error('animate failed');
    },
  });
  const handler = vi.fn();
  card.errorHandler = handler;
  card.expand();
  await settle(card);
  runFrames();
  await settle(card);
  expect(handler.mock.calls[0]![1]).toMatchObject({ source: 'animation' });
  expect(card.failed).toBe(false);
  expect(card.expanded).toBe(true);
});

// ---- F08 virtualised lists (WarCardGroup) ----

async function makeVirtual(n: number): Promise<WarCardGroup> {
  const group = new WarCardGroup();
  group.setAttribute('virtual', '');
  group.setAttribute('virtual-height', '400px');
  group.setAttribute('estimate-size', '100');
  group.setAttribute('overscan', '3');
  group.items = Array.from({ length: n }, (_, i) => `Item ${i}`);
  group.renderItem = (item, index) => {
    const card = new WarCard();
    card.heading = String(item);
    card.id = `v${index}`;
    return card;
  };
  document.body.append(group);
  await group.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await group.updateComplete;
  return group;
}
const indexes = (group: WarCardGroup): number[] =>
  [...group.shadowRoot!.querySelectorAll<HTMLElement>('[data-index]')].map(
    (e) => Number(e.dataset['index']),
  );

test('CARD-A11-F08: the DOM holds the viewport plus the overscan whatever the list size', async () => {
  const small = await makeVirtual(50);
  const large = await makeVirtual(5000);
  expect(indexes(large).length).toBe(indexes(small).length);
  expect(indexes(large).length).toBeLessThanOrEqual(4 + 3);
});

test('CARD-A11-F08: finding the window does not walk the whole list', () => {
  const reads = vi.fn();
  const sizes = new Map<number, number>();
  const counting: ReadonlyMap<number, number> = {
    get: (index: number) => {
      reads(index);
      return sizes.get(index);
    },
    has: (index: number) => sizes.has(index),
    get size() {
      return sizes.size;
    },
    forEach: sizes.forEach.bind(sizes),
    entries: () => sizes.entries(),
    keys: () => sizes.keys(),
    values: () => sizes.values(),
    [Symbol.iterator]: () => sizes[Symbol.iterator](),
  };
  const window10k = virtualWindow({
    count: 100000,
    estimate: 100,
    sizes: counting,
    scrollTop: 0,
    viewport: 400,
    overscan: 3,
  });
  expect(window10k.total).toBe(10_000_000);
  expect(window10k.end).toBe(7);
  expect(reads.mock.calls.length).toBeLessThan(30);
});

test('CARD-A11-F08: measured sizes replace the estimates in the total', () => {
  const sizes = new Map([
    [0, 150],
    [1, 50],
  ]);
  const range = virtualWindow({
    count: 1000,
    estimate: 100,
    sizes,
    scrollTop: 0,
    viewport: 400,
    overscan: 0,
  });
  expect(range.total).toBe(100_000);
  const taller = virtualWindow({
    count: 1000,
    estimate: 100,
    sizes: new Map([[900, 300]]),
    scrollTop: 0,
    viewport: 400,
    overscan: 0,
  });
  expect(taller.total).toBe(100_200);
});

test('CARD-A11-F08: jumping to a distant index renders that item and keeps the count bounded', async () => {
  const group = await makeVirtual(5000);
  group.scrollToIndex(4321);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await group.updateComplete;
  expect(indexes(group)).toContain(4321);
  expect(indexes(group).length).toBeLessThan(12);
});

test('CARD-A11-F08: assistive technology gets the set size and the position of every rendered item', async () => {
  const group = await makeVirtual(5000);
  const item = group.shadowRoot!.querySelector('[data-index="2"]')!;
  expect(item.getAttribute('aria-setsize')).toBe('5000');
  expect(item.getAttribute('aria-posinset')).toBe('3');
});

test('CARD-A11-F08: resizing the viewport recomputes the window', async () => {
  stubObservers();
  const group = await makeVirtual(500);
  const before = indexes(group).length;
  group.setAttribute('virtual-height', '1000px');
  await group.updateComplete;
  expect(indexes(group).length).toBeGreaterThan(before);
});

// ---- F09 metrics ----

test('CARD-A11-F09: metrics are off by default and cost no clock reads', async () => {
  const card = await add({ collapsible: true });
  const seen = events(card, 'war-metrics-report');
  const reads = WarCard.clock.reads;
  card.expand();
  await settle(card);
  expect(seen.length).toBe(0);
  expect(WarCard.clock.reads).toBe(reads);
  expect(card.lastMetricsReport).toBeUndefined();
});

test('CARD-A11-F09: an expand reports its timings through the event and the handler', async () => {
  WarCard.clock.freeze(5);
  const card = await add({ collapsible: true, 'collect-metrics': true });
  const handler = vi.fn();
  card.metricsHandler = handler;
  const seen = events(card, 'war-metrics-report');
  card.expand();
  await settle(card);
  expect(handler).toHaveBeenCalledTimes(1);
  expect(seen[0]!.detail).toEqual({
    type: 'expand',
    renderMs: 0,
    animationMs: 0,
    queuedMs: 0,
    totalMs: 0,
    contentHeight: 0,
    animated: false,
    reducedMotion: false,
  });
});

test('CARD-A11-F09: animation time and content height come from the actual work', async () => {
  stubAnimation();
  stubMotion(false);
  let now = 100;
  vi.spyOn(WarCard.clock, 'now').mockImplementation(() => now);
  const card = await add({
    collapsible: true,
    'collect-metrics': true,
    'animate-expand': true,
  });
  card.expand();
  await settle(card);
  now = 110;
  runFrames();
  now = 310;
  FakeAnimation.all[0]!.finish();
  const metrics = card.lastMetricsReport!;
  expect(metrics.animationMs).toBe(200);
  expect(metrics.totalMs).toBe(210);
  expect(metrics.contentHeight).toBe(120);
  expect(metrics.animated).toBe(true);
});

test('CARD-A11-F09: reduced motion and collapses are reported too', async () => {
  stubMotion(true);
  const card = await add({
    collapsible: true,
    'collect-metrics': true,
    'animate-expand': true,
  });
  const seen = events(card, 'war-metrics-report');
  card.expand();
  await settle(card);
  card.collapse();
  await settle(card);
  expect(seen.map((e) => e.detail.type)).toEqual(['expand', 'collapse']);
  expect(seen[0]!.detail.animated).toBe(false);
  expect(seen[0]!.detail.reducedMotion).toBe(true);
});

test('CARD-A11-F09: high-frequency toggling reports each change and keeps only the last report', async () => {
  const card = await add({ collapsible: true, 'collect-metrics': true });
  const seen = events(card, 'war-metrics-report');
  for (let i = 0; i < 20; i++) {
    card.toggleExpanded();
    await settle(card);
  }
  expect(seen.length).toBe(20);
  expect(card.lastMetricsReport!.type).toBe('collapse');
});

test('CARD-A11-F09: metrics are silent for assistive technology', async () => {
  const card = await add({
    collapsible: true,
    'collect-metrics': true,
    heading: 'FAQ',
  });
  const before = card.shadowRoot!.querySelectorAll('[aria-live],[role]').length;
  card.expand();
  await settle(card);
  expect(card.shadowRoot!.querySelectorAll('[aria-live],[role]').length).toBe(
    before,
  );
  expect(live(card)).not.toMatch(/ms/);
});

test('CARD-A11-F09: WarCard.metricsEnabled turns metrics on for every card and a throwing handler is contained', async () => {
  WarCard.metricsEnabled = true;
  const card = await add({ collapsible: true });
  card.metricsHandler = () => {
    throw new Error('dashboard down');
  };
  const seen = events(card, 'war-metrics-report');
  expect(() => card.expand()).not.toThrow();
  await settle(card);
  expect(seen.length).toBe(1);
});

// ---- F10 concurrent expand limit ----

async function many(n: number): Promise<WarCard[]> {
  const cards: WarCard[] = [];
  for (let i = 0; i < n; i++)
    cards.push(
      await add({
        collapsible: true,
        heading: `Q${i}`,
        'announce-changes': true,
      }),
    );
  return cards;
}

test('CARD-A11-F10: no more than the limit expand at once, the rest wait in order', async () => {
  WarCard.maxConcurrentExpand = 2;
  const cards = await many(6);
  for (const card of cards) card.expand();
  expect(cards.filter((c) => c.expanded).length).toBe(2);
  expect(WarCard.expandQueue).toEqual(cards.slice(2));
  expect(cards[3]!.queued).toBe(true);
  expect(cards[3]!.hasAttribute('data-queued')).toBe(true);
});

test('CARD-A11-F10: slots free up frame by frame and the queue drains', async () => {
  WarCard.maxConcurrentExpand = 2;
  const cards = await many(5);
  for (const card of cards) card.expand();
  const opened: number[] = [];
  for (let step = 0; step < 4; step++) {
    for (const card of cards) await settle(card);
    runFrames();
    opened.push(cards.filter((c) => c.expanded).length);
  }
  expect(opened).toEqual([4, 5, 5, 5]);
  expect(WarCard.expandQueue.length).toBe(0);
  expect(cards.every((c) => !c.queued)).toBe(true);
});

test('CARD-A11-F10: collapsing a queued card removes it from the queue', async () => {
  WarCard.maxConcurrentExpand = 1;
  const cards = await many(3);
  for (const card of cards) card.expand();
  cards[1]!.collapse();
  expect(WarCard.expandQueue).toEqual([cards[2]]);
  for (let i = 0; i < 3; i++) {
    for (const card of cards) await settle(card);
    runFrames();
  }
  expect(cards.map((c) => c.expanded)).toEqual([true, false, true]);
});

test('CARD-A11-F10: immediate expands skip the queue and a limit of 0 turns it off', async () => {
  WarCard.maxConcurrentExpand = 1;
  const cards = await many(3);
  cards[0]!.expand();
  cards[1]!.expand();
  cards[2]!.expand({ immediate: true });
  expect(cards.map((c) => c.expanded)).toEqual([true, false, true]);
  WarCard.maxConcurrentExpand = 0;
  const free = await many(4);
  for (const card of free) card.expand();
  expect(free.every((c) => c.expanded)).toBe(true);
});

test('CARD-A11-F10: a queued card is announced only when it becomes visible', async () => {
  WarCard.maxConcurrentExpand = 1;
  const [first, second] = await many(2);
  first!.expand();
  second!.expand();
  await settle(second!);
  expect(live(second!)).toBe('');
  await settle(first!);
  runFrames();
  await settle(second!);
  expect(live(second!)).toContain('Q1');
});

test('CARD-A11-F10: a queue beyond maxQueue expands the overflow at once', async () => {
  WarCard.maxConcurrentExpand = 1;
  WarCard.scheduling.maxQueue = 2;
  const cards = await many(6);
  for (const card of cards) card.expand();
  expect(WarCard.expandQueue.length).toBe(2);
  expect(cards.filter((c) => c.expanded).length).toBe(4);
  expect(WarCard.scheduling.stats.overflow).toBe(3);
});

test('CARD-A11-F10: a user click is rate limited like expand() and a repeated click does not queue twice', async () => {
  WarCard.maxConcurrentExpand = 1;
  const [a, b] = await many(2);
  part(a!, 'toggle')!.click();
  part(b!, 'toggle')!.click();
  part(b!, 'toggle')!.click();
  expect(a!.expanded).toBe(true);
  expect(b!.queued).toBe(true);
  expect(WarCard.expandQueue.length).toBe(1);
});

test('CARD-A11-F10: maxConcurrentExpand=1 holds the slot while the expand animation runs', async () => {
  stubAnimation();
  stubMotion(false);
  WarCard.maxConcurrentExpand = 1;
  const [a, b] = await Promise.all(
    [0, 1].map(() => add({ collapsible: true, 'animate-expand': true })),
  );
  a!.expand();
  b!.expand();
  await settle(a!);
  runFrames();
  runFrames();
  expect(FakeAnimation.all.length).toBe(1);
  expect(WarCard.scheduling.active).toBe(1);
  expect(b!.expanded).toBe(false);
  expect(b!.queued).toBe(true);
  FakeAnimation.all[0]!.finish();
  runFrames();
  await settle(b!);
  expect(b!.expanded).toBe(true);
});

test('CARD-A11-F10: a card moved in the DOM re-requests its queued expand', async () => {
  WarCard.maxConcurrentExpand = 1;
  const [a, b] = await many(2);
  a!.expand();
  b!.expand();
  expect(b!.queued).toBe(true);
  const holder = document.createElement('div');
  document.body.append(holder);
  holder.append(b!);
  await settle(b!);
  expect(WarCard.expandQueue).toEqual([b]);
  expect(b!.queued).toBe(true);
  for (let i = 0; i < 3; i++) {
    await settle(a!);
    runFrames();
  }
  await settle(b!);
  expect(b!.expanded).toBe(true);
  expect(WarCard.expandQueue.length).toBe(0);
});

test('CARD-A11-F10: resetReliability clears the queued marker of connected cards', async () => {
  WarCard.maxConcurrentExpand = 1;
  const [a, b] = await many(2);
  a!.expand();
  b!.expand();
  expect(b!.hasAttribute('data-queued')).toBe(true);
  WarCard.resetReliability();
  expect(b!.hasAttribute('data-queued')).toBe(false);
});

test('CARD-A11-F07: several error listeners are all told and can be removed', async () => {
  const card = await add({ heading: 'T' });
  const one = vi.fn();
  const two = vi.fn();
  WarCard.addErrorListener(one);
  WarCard.addErrorListener(two);
  card.reportContentError(new Error('a'));
  expect(one).toHaveBeenCalledTimes(1);
  expect(two).toHaveBeenCalledTimes(1);
  WarCard.removeErrorListener(one);
  card.retry();
  card.reportContentError(new Error('b'));
  expect(one).toHaveBeenCalledTimes(1);
  expect(two).toHaveBeenCalledTimes(2);
});

test('CARD-A11-F07: a repeating error stops being retryable after three retries even when updates succeed in between', async () => {
  const card = await add({ heading: 'T' }, '<p>Body</p>');
  const seen = events(card, 'war-content-error');
  for (let i = 0; i < 4; i++) {
    card.reportContentError(new Error('same'));
    await settle(card);
    if (i < 3) {
      card.retry();
      await settle(card);
      card.requestUpdate();
      await settle(card);
      expect(card.failed).toBe(false);
    }
  }
  expect(seen.map((e) => e.detail['recoverable'])).toEqual([true, true, true, false]);
  expect(part(card, 'retry')).toBeNull();
});

test('CARD-A11-F07: with no handler or listener the fault is logged with console.error once per message, outside dev mode', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const card = await add({ heading: 'T' });
  card.reportContentError(new Error('boom'));
  await settle(card);
  card.retry();
  card.reportContentError(new Error('boom'));
  await settle(card);
  expect(log).toHaveBeenCalledTimes(1);
  card.retry();
  card.reportContentError(new Error('other'));
  expect(log).toHaveBeenCalledTimes(2);
  card.errorHandler = () => {};
  card.retry();
  card.reportContentError(new Error('third'));
  expect(log).toHaveBeenCalledTimes(2);
});

test('CARD-A11-F03: a card moved in the DOM re-syncs its size and a realised lazy card stays realised', async () => {
  stubObservers();
  const card = await add(
    { collapsible: true, 'lazy-content': true, 'observe-size': true },
    lazyImage,
  );
  const img = card.querySelector('img')!;
  card.expand();
  await settle(card);
  expect(img.hasAttribute('src')).toBe(true);
  const sizeObservers = resizes().length;
  const states: string[] = [];
  card.addEventListener('war-content-state-change', (e) =>
    states.push((e as CustomEvent<{ state: string }>).detail.state),
  );
  const holder = document.createElement('div');
  document.body.append(holder);
  holder.append(card);
  await settle(card);
  expect(resizes().length).toBeGreaterThan(sizeObservers);
  expect(resizes().at(-1)!.observed).toBe(1);
  expect(img.hasAttribute('src')).toBe(true);
  expect(card.contentState).toBe('ready');
  expect(states).toEqual([]);
});

// ---- F11 deterministic snapshots ----

test('CARD-A11-F11: deterministic cards get sequential ids that restart with resetIds', async () => {
  WarCard.testMode = true;
  WarCard.resetIds();
  const a = await add({ collapsible: true, heading: 'A' });
  const b = await add({ collapsible: true, heading: 'B' });
  const ids = [
    part(a, 'toggle')!.getAttribute('aria-controls'),
    part(b, 'toggle')!.getAttribute('aria-controls'),
  ];
  expect(ids).toEqual(['war-card-t1-body', 'war-card-t2-body']);
  document.body.innerHTML = '';
  WarCard.resetIds();
  const again = await add({ collapsible: true, heading: 'A' });
  expect(part(again, 'toggle')!.getAttribute('aria-controls')).toBe(
    'war-card-t1-body',
  );
});

test('CARD-A11-F11: a deterministic card never animates and ends in the final state', async () => {
  stubAnimation();
  stubMotion(false);
  const card = await add({
    collapsible: true,
    'animate-expand': true,
    deterministic: true,
  });
  card.expand();
  await settle(card);
  card.collapse();
  await settle(card);
  expect(FakeAnimation.all.length).toBe(0);
  expect(frames.length).toBe(0);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(true);
  expect(card.hasAttribute('data-deterministic')).toBe(true);
});

test('CARD-A11-F11: time is frozen and the update flash is skipped', async () => {
  WarCard.clock.freeze(42);
  const card = await add({
    collapsible: true,
    'collect-metrics': true,
    deterministic: true,
  });
  card.expand();
  await settle(card);
  card.bind({ heading: 'New' }, { replay: true });
  await settle(card);
  expect(card.hasAttribute('data-updated')).toBe(false);
  expect(card.lastMetricsReport!.totalMs).toBe(0);
  const twice = await add({
    collapsible: true,
    'collect-metrics': true,
    deterministic: true,
  });
  twice.expand();
  await settle(twice);
  expect(twice.lastMetricsReport).toEqual(card.lastMetricsReport);
});

test('CARD-A11-F11: two renders of the same input give identical markup', async () => {
  WarCard.testMode = true;
  const snapshot = async (): Promise<string> => {
    document.body.innerHTML = '';
    WarCard.resetIds();
    const card = await add({
      collapsible: true,
      heading: 'FAQ',
      expanded: true,
      'data-testid': 'f',
    });
    return card.shadowRoot!.innerHTML.replace(/<!--[\s\S]*?-->/g, '');
  };
  expect(await snapshot()).toBe(await snapshot());
});

test('CARD-A11-F11: deterministic mode keeps the accessibility attributes', async () => {
  const card = await add({
    collapsible: true,
    deterministic: true,
    heading: 'FAQ',
    'announce-changes': true,
  });
  expect(part(card, 'toggle')!.getAttribute('aria-expanded')).toBe('false');
  expect(part(card, 'toggle')!.getAttribute('aria-controls')).toBe(
    part(card, 'body')!.id,
  );
  card.expand();
  await settle(card);
  expect(live(card)).toContain('FAQ');
});

test('CARD-A11-F11: nested cards and a mode switched mid-test keep their ids and stay valid', async () => {
  WarCard.testMode = true;
  WarCard.resetIds();
  const outer = await add(
    { collapsible: true, heading: 'Outer' },
    '<war-card collapsible heading="Inner" body="Inner body"></war-card>',
  );
  const inner = outer.querySelector('war-card') as WarCard;
  await settle(inner);
  const outerId = part(outer, 'body')!.id;
  const innerId = part(inner, 'body')!.id;
  expect(outerId).not.toBe(innerId);
  WarCard.testMode = false;
  outer.requestUpdate();
  await settle(outer);
  expect(part(outer, 'body')!.id).toBe(outerId);
});

test('CARD-A11-F11: the server markup helper falls back to a level 3 heading when headingLevel is not a number', () => {
  for (const headingLevel of [NaN, Infinity, -Infinity]) {
    const html = cardServerMarkup({ heading: 'T', headingLevel });
    expect(html).toContain('<h3');
    expect(html).not.toMatch(/NaN|Infinity/);
  }
  expect(cardServerMarkup({ heading: 'T', headingLevel: 9 })).toContain('<h6');
});

// ---- F12 graceful degradation ----

test('CARD-A11-F12: expand, collapse and announcements work without any observer API', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  vi.stubGlobal('IntersectionObserver', undefined);
  stubBrokenMutation();
  vi.stubGlobal('matchMedia', undefined);
  const card = await add({
    collapsible: true,
    heading: 'FAQ',
    'observe-size': true,
    'announce-changes': true,
  });
  card.expand();
  await settle(card);
  expect(part(card, 'toggle')!.getAttribute('aria-expanded')).toBe('true');
  expect(live(card)).toContain('FAQ');
  card.collapse();
  await settle(card);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(true);
});

test('CARD-A11-F12: missing APIs are detected and logged once for all cards', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('ResizeObserver', undefined);
  for (let i = 0; i < 5; i++) await add({ 'observe-size': true });
  const messages = warn.mock.calls.map((call) => String(call[0]));
  expect(messages.filter((m) => m.includes('resizeObserver')).length).toBe(1);
  expect(WarCard.degraded).toContain('resizeObserver');
});

test('CARD-A11-F12: an animate-less environment degrades quietly', async () => {
  stubMotion(false);
  const card = await add({ collapsible: true, 'animate-expand': true });
  card.expand();
  await settle(card);
  expect(frames.length).toBe(0);
  expect(part(card, 'body')!.hasAttribute('hidden')).toBe(false);
  expect(WarCard.degraded).toContain('animate');
});

test('CARD-A11-F12: an observer that throws, or is only partly implemented, is skipped without an exception', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor() {
        throw new Error('restricted');
      }
    },
  );
  vi.stubGlobal('IntersectionObserver', class {});
  const card = await add(
    { 'observe-size': true, 'lazy-content': true },
    lazyImage,
  );
  await settle(card);
  expect(card.failed).toBe(false);
  expect(WarCard.degraded).toEqual(
    expect.arrayContaining(['resizeObserver', 'intersectionObserver']),
  );
  expect(card.querySelector('img')!.getAttribute('src')).toBe('/hero.png');
});

test('CARD-A11-F12: an observer whose observe() throws is released', async () => {
  class Throwing extends FakeObserver {
    override observe(): void {
      throw new Error('no');
    }
  }
  FakeObserver.created = 0;
  FakeObserver.disconnected = 0;
  vi.stubGlobal('ResizeObserver', Throwing);
  const card = await add({ 'observe-size': true });
  expect(card.failed).toBe(false);
  expect(FakeObserver.disconnected).toBe(1);
  window.dispatchEvent(new Event('resize'));
  await Promise.resolve();
  expect(card.size).toBeDefined();
});

test('CARD-A11-F12: refreshCapabilities picks up an API that appears later', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  const card = await add({ 'observe-size': true });
  expect(WarCard.degraded).toContain('resizeObserver');
  stubObservers();
  WarCard.refreshCapabilities();
  await settle(card);
  expect(resizes().length).toBe(1);
  expect(WarCard.degraded).not.toContain('resizeObserver');
  expect(card.resources.observers).toBeGreaterThanOrEqual(1);
});

test('CARD-A11-F12: without MutationObserver slot changes are still noticed through slotchange', async () => {
  stubBrokenMutation();
  const card = await add({ heading: 'T' }, '');
  card.append(
    Object.assign(document.createElement('div'), {
      slot: 'footer',
      textContent: 'F',
    }),
  );
  card.shadowRoot!.dispatchEvent(new Event('slotchange'));
  await settle(card);
  expect(part(card, 'footer')).not.toBeNull();
});
