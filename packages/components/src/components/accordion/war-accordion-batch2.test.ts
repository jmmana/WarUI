import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarAccordion } from './war-accordion.js';
import './war-accordion.js';

async function mount(extra = '', attributes = '') {
  document.body.innerHTML = `<war-accordion-list ${attributes}><war-accordion-item value="a" header="A">${extra}<p slot="panel">Details</p></war-accordion-item><war-accordion-item value="b" header="B"></war-accordion-item></war-accordion-list>`;
  const list = document.querySelector(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  await settle(list);
  return list;
}
async function settle(list: WarAccordion) {
  await list.updateComplete;
  for (const item of list.getItems()) await item.updateComplete;
}
function key(target: Element, value: string, isComposing = false) {
  return target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: value,
      isComposing,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}
afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('accordion batch 2 headers', () => {
  it('ACCO-A03-F07 wires custom triggers and falls back when missing', async () => {
    const list = await mount(
      '<div slot="header"><span war-accordion-trigger>Details</span><button war-accordion-trigger>Other</button></div>',
    );
    const item = list.getItems()[0]!;
    item.triggerZone = 'custom';
    await settle(list);
    const custom = item.querySelector('span')!;
    expect(custom.getAttribute('role')).toBe('button');
    expect(custom.getAttribute('tabindex')).toBe('0');
    key(custom, 'Enter');
    await settle(list);
    expect(custom.getAttribute('aria-expanded')).toBe('true');
    expect(custom.getAttribute('aria-controls')).toBe(
      item.shadowRoot!.querySelector('.panel')!.id,
    );
    item.querySelector('button')!.click();
    expect(item.expanded).toBe(true);
    key(custom, ' ');
    expect(item.expanded).toBe(false);
    item.replaceChildren();
    item.requestUpdate();
    await settle(list);
    item.shadowRoot!.querySelector('button')!.click();
    expect(item.expanded).toBe(true);
  });
  it('ACCO-A03-F11 keeps header actions outside the trigger and passes native events', async () => {
    const list = await mount('<button slot="headerActions">Edit</button>');
    const item = list.getItems()[0]!;
    const action = item.querySelector('button')!;
    const handler = vi.fn();
    action.addEventListener('click', handler);
    action.click();
    key(action, 'Enter');
    key(action, ' ');
    expect(handler).toHaveBeenCalledOnce();
    expect(item.expanded).toBe(false);
    expect(
      item.shadowRoot!.querySelector('slot[name="headerActions"]')!
        .parentElement,
    ).toBe(item.shadowRoot!.querySelector('.heading'));
    expect(
      item
        .shadowRoot!.querySelector('button')!
        .querySelector('slot[name="headerActions"]'),
    ).toBeNull();
  });
  it('ACCO-A03-F12 isolates editable headers and IME while retaining navigation', async () => {
    const list = await mount(
      '<div slot="headerActions"><input><textarea></textarea><select><option>One</option></select><span contenteditable="true">Edit</span></div>',
    );
    const [item, next] = list.getItems();
    for (const field of item!.querySelectorAll(
      'input, textarea, select, [contenteditable]',
    )) {
      for (const value of [' ', 'Enter', 'ArrowDown', 'ArrowUp', 'Home', 'End'])
        expect(key(field, value)).toBe(true);
    }
    const trigger = item!.shadowRoot!.querySelector('button')!;
    expect(key(trigger, 'ArrowDown', true)).toBe(true);
    expect(item!.expanded).toBe(false);
    key(trigger, 'ArrowDown');
    expect(next!.shadowRoot!.activeElement).toBe(
      next!.shadowRoot!.querySelector('button'),
    );
  });
  it('ACCO-A03-F13 ignores marked paths and custom selectors without swallowing handlers', async () => {
    const list = await mount(
      '<span slot="header" data-war-accordion-ignore><span class="badge">Badge</span></span>',
    );
    const item = list.getItems()[0]!;
    const badge = item.querySelector<HTMLElement>('.badge')!;
    const handler = vi.fn();
    badge.addEventListener('click', handler);
    badge.click();
    expect(handler).toHaveBeenCalledOnce();
    expect(item.expanded).toBe(false);
    badge.parentElement!.removeAttribute('data-war-accordion-ignore');
    item.toggleIgnoreSelector = '.badge';
    badge.click();
    expect(item.expanded).toBe(false);
    item.toggleIgnoreSelector = '[';
    badge.click();
    expect(item.expanded).toBe(true);
    item.toggleIgnoreSelector = '';
    list.setAttribute('data-war-accordion-ignore', '');
    badge.click();
    expect(item.expanded).toBe(false);
  });
});

describe('accordion batch 2 mounting', () => {
  it('ACCO-A04-F12 mounts before expansion and unmounts after collapse ends', async () => {
    const list = await mount('', 'content-rendering="lazy-unmount"');
    const item = list.getItems()[0]!;
    const events: string[] = [];
    for (const name of [
      'content-mounted',
      'expand-start',
      'collapse-end',
      'content-unmount',
    ])
      item.addEventListener(`war-${name}`, () => events.push(name));
    expect(item.isMounted).toBe(false);
    list.open('a');
    await settle(list);
    expect(item.isMounted).toBe(true);
    expect(events.slice(0, 2)).toEqual(['content-mounted', 'expand-start']);
    list.close('a');
    await settle(list);
    await Promise.resolve();
    await settle(list);
    expect(events.indexOf('collapse-end')).toBeLessThan(
      events.indexOf('content-unmount'),
    );
    expect(item.isMounted).toBe(false);
  });
  it('ACCO-A05-F06 purges closed caches and defers open eviction', async () => {
    const list = await mount('', 'keep-alive');
    const item = list.getItems()[0]!;
    list.open('a');
    await settle(list);
    expect(list.getCachedIds()).toContain('a');
    list.evict('a');
    expect(item.isMounted).toBe(true);
    list.close('a');
    await settle(list);
    await Promise.resolve();
    await settle(list);
    expect(item.isMounted).toBe(false);
    list.open('b');
    await settle(list);
    list.close('b');
    await settle(list);
    const changed = vi.fn();
    list.addEventListener('war-cache-change', changed);
    list.clearCache();
    await settle(list);
    expect(changed).toHaveBeenCalledOnce();
    expect(list.getCachedIds()).toEqual([]);
    list.keepAliveExclude = ['a'];
    await settle(list);
    list.open('a');
    await settle(list);
    expect(list.getCachedIds()).not.toContain('a');
  });
  it('ACCO-A05-F07 defers one panel per idle callback and cancels on disconnect', async () => {
    const callbacks: IdleRequestCallback[] = [];
    vi.stubGlobal('requestIdleCallback', (callback: IdleRequestCallback) => {
      callbacks.push(callback);
      return callbacks.length;
    });
    const cancel = vi.fn();
    vi.stubGlobal('cancelIdleCallback', cancel);
    const list = await mount('', 'content-rendering="lazy" defer-mount="idle"');
    await Promise.resolve();
    expect(list.getItems().every((item) => !item.isMounted)).toBe(true);
    callbacks.shift()!({} as unknown as IdleDeadline);
    await settle(list);
    expect(list.getItems().map((item) => item.isMounted)).toEqual([
      true,
      false,
    ]);
    list.remove();
    expect(cancel).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('ACCO-A05-F08 reuses in-flight prefetch and cancels brief intent', async () => {
    const list = await mount('', 'content-rendering="lazy"');
    const item = list.getItems()[0]!;
    item.loader = vi.fn(() => Promise.resolve('Loaded'));
    list.prefetchOn = ['hover'];
    list.prefetchDelay = 5;
    const trigger = item.shadowRoot!.querySelector('button')!;
    trigger.dispatchEvent(
      new MouseEvent('pointerover', { bubbles: true, composed: true }),
    );
    trigger.dispatchEvent(
      new MouseEvent('pointerout', { bubbles: true, composed: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(item.loader).not.toHaveBeenCalled();
    await Promise.all([list.prefetch('a'), list.prefetch('a')]);
    list.open('a');
    await settle(list);
    expect(item.loader).toHaveBeenCalledOnce();
    expect(item.shadowRoot!.textContent).toContain('Loaded');
  });
});

describe('accordion batch 2 nesting and motion', () => {
  it('ACCO-A02-F20 scopes nested state, deep guards, hashes and persistence', async () => {
    const list = await mount(
      '<war-accordion-list slot="panel" expand-mode="multiple" persist-key="shared" persist-storage="session"><war-accordion-item value="child" header="Child"></war-accordion-item></war-accordion-list>',
      'expand-mode="multiple" hash-linking persist-key="shared" persist-storage="session"',
    );
    const nested = list.querySelector(
      'war-accordion-list',
    ) as unknown as WarAccordion;
    await settle(nested);
    await list.expandAll();
    expect(nested.getExpanded()).toEqual([]);
    nested.guard = () => false;
    await list.expandAll({ deep: true });
    expect(nested.getExpanded()).toEqual([]);
    nested.guard = undefined;
    await list.expandAll({ deep: true });
    expect(nested.getExpanded()).toEqual(['child']);
    expect(sessionStorage.getItem('shared/a')).toBe('["child"]');
    await list.collapseAll();
    expect(nested.getExpanded()).toEqual(['child']);
    list.closeChildrenOnCollapse = true;
    list.open('a');
    list.close('a');
    expect(nested.getExpanded()).toEqual([]);
    history.replaceState(null, '', '#a/child');
    window.dispatchEvent(new Event('hashchange'));
    await settle(list);
    await settle(nested);
    await Promise.resolve();
    expect(list.getExpanded()).toContain('a');
    expect(nested.getExpanded()).toEqual(['child']);
    history.replaceState(null, '', location.pathname);
    sessionStorage.clear();
  });
  it('ACCO-A04-F20 staggers, caps total time and cancels the opposite operation', async () => {
    vi.useFakeTimers();
    try {
      const list = await mount(
        '',
        'expand-mode="multiple" stagger-delay="100" max-stagger-total="20"',
      );
      const opening = list.expandAll();
      expect(list.getExpanded()).toEqual(['a']);
      await vi.advanceTimersByTimeAsync(19);
      expect(list.getExpanded()).toEqual(['a']);
      await vi.advanceTimersByTimeAsync(1);
      await opening;
      expect(list.getExpanded()).toEqual(['a', 'b']);
      const closing = list.collapseAll();
      expect(list.getExpanded()).toEqual(['b']);
      const reopening = list.expandAll();
      await vi.advanceTimersByTimeAsync(25);
      await Promise.all([closing, reopening]);
      expect(list.getExpanded()).toEqual(['a', 'b']);
      list.guard = () => Promise.resolve(true);
      const guarded = list.collapseAll();
      await vi.advanceTimersByTimeAsync(25);
      await guarded;
      expect(list.getExpanded()).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
  it('ACCO-A04-F21 uses a compositor animation and scrolls only after completion', async () => {
    const list = await mount(
      '',
      'animation-strategy="compositor" scroll-into-view-on-expand',
    );
    const item = list.getItems()[0]!;
    item.ready = true;
    await settle(list);
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const animate = vi.fn(
      () => ({ finished, cancel: vi.fn() }) as unknown as Animation,
    );
    const panel = item.shadowRoot!.querySelector('.panel')!;
    Object.defineProperty(panel, 'animate', {
      configurable: true,
      value: animate,
    });
    const scroll = vi.fn();
    item.scrollIntoView = scroll;
    list.open('a');
    await settle(list);
    expect(animate).toHaveBeenCalledOnce();
    expect(scroll).not.toHaveBeenCalled();
    expect(animate.mock.calls[0]).toBeDefined();
    finish();
    await item.transitionEnd();
    await Promise.resolve();
    expect(scroll).toHaveBeenCalledOnce();
    expect(item.hasAttribute('data-scroll-anchoring')).toBe(true);
    list.scrollAnchoring = false;
    await settle(list);
    expect(item.hasAttribute('data-scroll-anchoring')).toBe(false);
  });
  it('ACCO-A05-F14 shares observation, batches height writes and stops on close', async () => {
    let notify!: ResizeObserverCallback;
    const observe = vi.fn();
    const unobserve = vi.fn();
    const disconnect = vi.fn();
    const construct = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          notify = callback;
          construct();
        }
        observe = observe;
        unobserve = unobserve;
        disconnect = disconnect;
      },
    );
    try {
      const list = await mount('', 'expand-mode="multiple"');
      await list.expandAll();
      await settle(list);
      expect(construct).toHaveBeenCalledOnce();
      expect(observe).toHaveBeenCalledTimes(2);
      const item = list.getItems()[0]!;
      const target = item.shadowRoot!.querySelector('.panel-content')!;
      const resized = vi.fn();
      list.addEventListener('war-content-resize', resized);
      notify(
        [
          { target, contentRect: { height: 125 } },
        ] as unknown as ResizeObserverEntry[],
        {} as unknown as ResizeObserver,
      );
      expect(
        item.style.getPropertyValue('--war-accordion-content-height'),
      ).toBe('');
      await new Promise((resolve) => requestAnimationFrame(resolve));
      expect(
        item.style.getPropertyValue('--war-accordion-content-height'),
      ).toBe('125px');
      expect(resized).toHaveBeenCalled();
      list.close('a');
      await settle(list);
      await Promise.resolve();
      await settle(list);
      expect(unobserve).toHaveBeenCalledWith(target);
      list.remove();
      expect(disconnect).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('accordion batch 2 regression boundaries', () => {
  it('keeps nested trigger clicks and arrow navigation inside their owner', async () => {
    const list = await mount(
      '<war-accordion-list slot="panel"><war-accordion-item value="child" header="Child"></war-accordion-item></war-accordion-list>',
    );
    const nested = list.querySelector(
      'war-accordion-list',
    ) as unknown as WarAccordion;
    await settle(nested);
    const child = nested.getItems()[0]!;
    const trigger = child.shadowRoot!.querySelector('button')!;
    trigger.click();
    await settle(nested);
    expect(nested.getExpanded()).toEqual(['child']);
    expect(list.getExpanded()).toEqual([]);
    const outerFocus = vi.spyOn(list.getItems()[1]!, 'focus');
    key(trigger, 'ArrowDown');
    expect(child.shadowRoot!.activeElement).toBe(trigger);
    expect(outerFocus).not.toHaveBeenCalled();
  });
  it('restores default form values after manual eviction', async () => {
    const list = await mount('', 'keep-alive');
    const item = list.getItems()[0]!;
    const template = document.createElement('template');
    template.innerHTML = '<input value="Original">';
    item.template = template;
    list.open('a');
    await settle(list);
    item.shadowRoot!.querySelector('input')!.value = 'Edited';
    list.close('a');
    await settle(list);
    await Promise.resolve();
    await settle(list);
    list.evict('a');
    await settle(list);
    list.open('a');
    await settle(list);
    expect(item.shadowRoot!.querySelector('input')!.value).toBe('Original');
  });
  it('removes staggering under reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    try {
      const list = await mount(
        '',
        'expand-mode="multiple" stagger-delay="200"',
      );
      const result = list.expandAll();
      expect(list.getExpanded()).toEqual(['a', 'b']);
      await result;
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('waits for visibility before scheduling deferred idle mounting', async () => {
    let intersect!: IntersectionObserverCallback;
    const disconnect = vi.fn();
    const idle = vi.fn(() => 1);
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          intersect = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    vi.stubGlobal('requestIdleCallback', idle);
    vi.stubGlobal('cancelIdleCallback', vi.fn());
    try {
      const list = await mount(
        '',
        'content-rendering="lazy" defer-mount="visible"',
      );
      await Promise.resolve();
      expect(idle).not.toHaveBeenCalled();
      intersect(
        [{ isIntersecting: false }] as unknown as IntersectionObserverEntry[],
        {} as unknown as IntersectionObserver,
      );
      expect(idle).not.toHaveBeenCalled();
      intersect(
        [{ isIntersecting: true }] as unknown as IntersectionObserverEntry[],
        {} as unknown as IntersectionObserver,
      );
      expect(idle).toHaveBeenCalledOnce();
      expect(disconnect).toHaveBeenCalled();
      list.remove();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
