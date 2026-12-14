import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

const flush = async (el: WarAutocomplete): Promise<void> => {
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
};

async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarAutocomplete): HTMLInputElement =>
  el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
const part = (el: WarAutocomplete, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`);
async function type(el: WarAutocomplete, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}
const paged = (calls: unknown[] = []) =>
  vi.fn(
    (ctx: { offset: number; pageSize?: number; cursor?: string | number }) => {
      calls.push(ctx);
      const size = ctx.pageSize ?? 3;
      const items = Array.from(
        { length: size },
        (_, i) => `Item ${ctx.offset + i + 1}`,
      );
      return Promise.resolve({
        items,
        total: 7,
        nextCursor: ctx.offset + size >= 7 ? null : ctx.offset + size,
      });
    },
  );

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('loading, rate limiting, retry and timeout', () => {
  it('A04-F02 hides the loading row until loading-delay elapses and sets aria-busy', async () => {
    vi.useFakeTimers();
    const el = await create((e) => {
      e.debounce = 0;
      e.loadingDelay = 100;
      e.dataSource = () => new Promise(() => undefined);
    });
    const events: boolean[] = [];
    el.addEventListener('war-loading-change', (e) =>
      events.push((e as CustomEvent<{ loading: boolean }>).detail.loading),
    );
    await type(el, 'a');
    await vi.advanceTimersByTimeAsync(10);
    await el.updateComplete;
    expect(input(el).getAttribute('aria-busy')).toBe('true');
    expect(part(el, 'loading')).toBeNull();
    await vi.advanceTimersByTimeAsync(150);
    await el.updateComplete;
    expect(part(el, 'loading')).not.toBeNull();
    expect(events).toEqual([true]);
  });

  it('A04-F05 throttle mode runs the first input at once', async () => {
    vi.useFakeTimers();
    const source = vi.fn(() => Promise.resolve(['a']));
    const el = await create((e) => {
      e.inputRateMode = 'throttle';
      e.throttleEdges = 'leading';
      e.debounce = 200;
      e.dataSource = source;
    });
    await type(el, 'a');
    await vi.advanceTimersByTimeAsync(0);
    expect(source).toHaveBeenCalledTimes(1);
    await type(el, 'ab');
    await vi.advanceTimersByTimeAsync(300);
    expect(source).toHaveBeenCalledTimes(1);
  });

  it('A04-F08 shows an error row with a retry button that repeats the query', async () => {
    let fail = true;
    const source = vi.fn(() =>
      fail ? Promise.reject(new Error('x')) : Promise.resolve(['Recovered']),
    );
    const el = await create((e) => {
      e.debounce = 0;
      e.retryText = 'Try again';
      e.dataSource = source;
    });
    await type(el, 'a');
    await flush(el);
    const retry = part(el, 'retry');
    expect(retry?.textContent.trim()).toBe('Try again');
    fail = false;
    retry?.click();
    await flush(el);
    expect(source).toHaveBeenCalledTimes(2);
    expect(part(el, 'option')?.textContent.trim()).toBe('Recovered');
  });

  it('A04-F09 retries automatically with backoff', async () => {
    vi.useFakeTimers();
    let n = 0;
    const source = vi.fn(() =>
      ++n < 3 ? Promise.reject(new Error('x')) : Promise.resolve(['ok']),
    );
    const el = await create((e) => {
      e.debounce = 0;
      e.retryAttempts = 3;
      e.retryBaseMs = 10;
      e.dataSource = source;
    });
    await type(el, 'a');
    await vi.advanceTimersByTimeAsync(500);
    await el.updateComplete;
    expect(source).toHaveBeenCalledTimes(3);
    expect(part(el, 'option')).not.toBeNull();
  });

  it('A04-F10 fails a request that exceeds timeout-ms', async () => {
    vi.useFakeTimers();
    const el = await create((e) => {
      e.debounce = 0;
      e.timeoutMs = 50;
      e.dataSource = () => new Promise(() => undefined);
    });
    await type(el, 'a');
    await vi.advanceTimersByTimeAsync(100);
    await el.updateComplete;
    expect(part(el, 'error')).not.toBeNull();
  });

  it('A04-F21 aborts the pending request when the list closes', async () => {
    let signal: AbortSignal | undefined;
    const el = await create((e) => {
      e.debounce = 0;
      e.cancelOnClose = true;
      e.dataSource = (ctx) => {
        signal = ctx.signal;
        return new Promise(() => undefined);
      };
    });
    await type(el, 'a');
    await flush(el);
    expect(signal?.aborted).toBe(false);
    el.hide();
    await flush(el);
    expect(signal?.aborted).toBe(true);
  });

  it('A04-F22 does not query while an IME composition is active', async () => {
    vi.useFakeTimers();
    const source = vi.fn(() => Promise.resolve(['x']));
    const el = await create((e) => {
      e.debounce = 0;
      e.dataSource = source;
    });
    input(el).dispatchEvent(new CompositionEvent('compositionstart'));
    await type(el, 'に');
    await vi.advanceTimersByTimeAsync(50);
    expect(source).not.toHaveBeenCalled();
    input(el).dispatchEvent(new CompositionEvent('compositionend'));
    await vi.advanceTimersByTimeAsync(50);
    expect(source).toHaveBeenCalledTimes(1);
  });

  it('A04-F25 emits request events', async () => {
    const el = await create((e) => {
      e.debounce = 0;
      e.dataSource = () => Promise.resolve(['a']);
    });
    const phases: string[] = [];
    el.addEventListener('war-request', (e) =>
      phases.push((e as CustomEvent<{ phase: string }>).detail.phase),
    );
    await type(el, 'a');
    await flush(el);
    expect(phases).toEqual(['start', 'end']);
  });

  it('A04-F26 adapts the debounce to observed latency', async () => {
    const el = await create((e) => {
      e.adaptiveDebounce = { minMs: 10, maxMs: 500, factor: 1 };
      e.dataSource = () => Promise.resolve(['a']);
    });
    expect(
      (el as unknown as { source: { effectiveDebounceMs: number } }).source
        .effectiveDebounceMs,
    ).toBe(250);
  });
});

describe('paging', () => {
  const open = async (setup: (e: WarAutocomplete) => void) => {
    const el = await create((e) => {
      e.debounce = 0;
      e.pageSize = 3;
      setup(e);
    });
    await type(el, '');
    await flush(el);
    return el;
  };
  const count = (el: WarAutocomplete) =>
    el.shadowRoot!.querySelectorAll('[role=option]').length;

  it('A04-F18/A14-F02 loads pages by offset with a load-more button', async () => {
    const calls: unknown[] = [];
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dataSource = paged(calls);
    });
    expect(count(el)).toBe(3);
    part(el, 'load-more')!.click();
    await flush(el);
    expect(count(el)).toBe(6);
    expect((calls[1] as { offset: number }).offset).toBe(3);
  });

  it('A14-F03 passes the cursor of the previous page', async () => {
    const calls: { cursor?: string | number }[] = [];
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dataSource = paged(calls);
    });
    el.loadMore();
    await flush(el);
    expect(calls[1]?.cursor).toBe(3);
  });

  it('A14-F01 loads the next page near the end when scrolled', async () => {
    const source = paged();
    const el = await open((e) => {
      e.dataSource = source;
      e.loadThreshold = 20;
    });
    const list = part(el, 'listbox')!;
    Object.defineProperties(list, {
      scrollHeight: { value: 300 },
      clientHeight: { value: 100 },
    });
    list.scrollTop = 100;
    list.dispatchEvent(new Event('scroll'));
    await flush(el);
    expect(source).toHaveBeenCalledTimes(1);
    list.scrollTop = 190;
    list.dispatchEvent(new Event('scroll'));
    await flush(el);
    expect(source).toHaveBeenCalledTimes(2);
  });

  it('A14-F09 a larger threshold loads earlier', async () => {
    const source = paged();
    const el = await open((e) => {
      e.dataSource = source;
      e.loadThreshold = 150;
    });
    const list = part(el, 'listbox')!;
    Object.defineProperties(list, {
      scrollHeight: { value: 300 },
      clientHeight: { value: 100 },
    });
    list.scrollTop = 60;
    list.dispatchEvent(new Event('scroll'));
    await flush(el);
    expect(source).toHaveBeenCalledTimes(2);
  });

  it('A14-F05 shows a loading-more row and announces it', async () => {
    let release: (v: never) => void = () => undefined;
    let first = true;
    const el = await open((e) => {
      e.loadMode = 'button';
      e.loadingMoreText = 'More coming';
      e.dataSource = () => {
        if (first) {
          first = false;
          return Promise.resolve({ items: ['a', 'b'], nextCursor: 2 });
        }
        return new Promise((r) => (release = r));
      };
    });
    el.loadMore();
    await flush(el);
    expect(part(el, 'loading-more')?.textContent.trim()).toBe('More coming');
    expect(part(el, 'status')?.textContent).toBe('More coming');
    release({ items: ['c'] } as never);
    await flush(el);
    expect(part(el, 'loading-more')).toBeNull();
  });

  it('A14-F06 shows the end text after the last page', async () => {
    const el = await open((e) => {
      e.loadMode = 'button';
      e.endText = 'That is all';
      e.dataSource = paged();
    });
    expect(part(el, 'end')).toBeNull();
    el.loadMore();
    await flush(el);
    el.loadMore();
    await flush(el);
    expect(count(el)).toBe(9);
    expect(part(el, 'end')?.textContent.trim()).toBe('That is all');
    expect(part(el, 'load-more')).toBeNull();
  });

  it('A14-F07 shows the total count', async () => {
    const el = await open((e) => {
      e.showTotal = true;
      e.dataSource = paged();
    });
    expect(part(el, 'total')?.textContent.replace(/\s+/g, ' ').trim()).toBe(
      'Showing 3 of 7',
    );
    expect(el.total).toBe(7);
  });

  it('A14-F11 ArrowDown on the last option loads the next page', async () => {
    const source = paged();
    const el = await open((e) => {
      e.dataSource = source;
    });
    const key = async (k: string) => {
      input(el).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
          cancelable: true,
        }),
      );
      await flush(el);
    };
    await key('ArrowDown');
    await key('ArrowDown');
    await key('ArrowDown');
    expect(source).toHaveBeenCalledTimes(1);
    await key('ArrowDown');
    expect(source).toHaveBeenCalledTimes(2);
    expect(count(el)).toBe(6);
  });

  it('A14-F12 keeps the active option when a page is appended', async () => {
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dataSource = paged();
    });
    input(el).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush(el);
    el.loadMore();
    await flush(el);
    expect(part(el, 'option-active')?.textContent.trim()).toBe('Item 1');
  });

  it('A14-F13 resets paging when the query changes', async () => {
    const calls: { offset: number }[] = [];
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dataSource = paged(calls);
    });
    el.loadMore();
    await flush(el);
    await type(el, 'x');
    await flush(el);
    expect(calls.at(-1)?.offset).toBe(0);
    expect(count(el)).toBe(3);
  });

  it('A14-F15 ignores loadMore while a page is in flight', async () => {
    let n = 0;
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dataSource = () => {
        n++;
        return n === 1
          ? Promise.resolve({ items: ['a'], nextCursor: 1 })
          : new Promise(() => undefined);
      };
    });
    el.loadMore();
    el.loadMore();
    el.loadMore();
    await flush(el);
    expect(n).toBe(2);
  });

  it('A14-F16 shows a page error with an inline retry', async () => {
    let n = 0;
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dataSource = () => {
        n++;
        if (n === 2) return Promise.reject(new Error('boom'));
        return Promise.resolve({
          items: [`p${n}`],
          nextCursor: n < 3 ? n : null,
        });
      };
    });
    el.loadMore();
    await flush(el);
    expect(count(el)).toBe(1);
    part(el, 'page-error')!.querySelector<HTMLElement>('[part=retry]')!.click();
    await flush(el);
    expect(count(el)).toBe(2);
    expect(part(el, 'page-error')).toBeNull();
  });

  it('A14-F20 drops items repeated by a later page', async () => {
    let n = 0;
    const el = await open((e) => {
      e.loadMode = 'button';
      e.dedupeKey = (item) => item;
      e.dataSource = () =>
        Promise.resolve(
          ++n === 1
            ? { items: ['a', 'b'], nextCursor: 1 }
            : { items: ['b', 'c'] },
        );
    });
    el.loadMore();
    await flush(el);
    expect(count(el)).toBe(3);
  });

  it('A14-F22 exposes hasMore, loadMore and retry as methods', async () => {
    const el = await open((e) => {
      e.dataSource = paged();
      e.loadMode = 'button';
    });
    expect(el.hasMore).toBe(true);
    expect(typeof el.retry).toBe('function');
    expect(el.requestPending).toBe(false);
  });
});

describe('open behaviour, option rendering and popup layout', () => {
  const objs = [
    { name: 'Alpha', icon: 'A1', tag: 'new', why: 'Sold out', off: false },
    { name: 'Beta', icon: 'B1', tag: 'hot', why: 'Sold out', off: true },
  ];
  const make = (setup: (e: WarAutocomplete) => void) =>
    create((e) => {
      e.options = objs;
      e.textField = 'name';
      e.valueField = 'name';
      setup(e);
    });
  const key = async (el: WarAutocomplete, k: string) => {
    input(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  };

  it('A09-F01 opens on focus', async () => {
    const el = await make((e) => (e.openOnFocus = true));
    input(el).dispatchEvent(new FocusEvent('focus'));
    await el.updateComplete;
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
  });

  it('A09-F02 click toggles the open list', async () => {
    const el = await make((e) => (e.clickToggle = true));
    input(el).click();
    await el.updateComplete;
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
    input(el).click();
    await el.updateComplete;
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
  });

  it('A09-F09 Tab commits the active option', async () => {
    const el = await make((e) => (e.selectOnTab = true));
    await key(el, 'ArrowDown');
    await key(el, 'Tab');
    expect(input(el).value).toBe('Alpha');
  });

  it('A09-F09 without select-on-tab Tab commits nothing', async () => {
    const el = await make(() => undefined);
    await key(el, 'ArrowDown');
    await key(el, 'Tab');
    expect(input(el).value).toBe('');
  });

  it('A05-F04/F06 render a leading icon and trailing meta', async () => {
    const el = await make((e) => {
      e.iconField = 'icon';
      e.metaField = 'tag';
    });
    await key(el, 'ArrowDown');
    expect(part(el, 'icon')?.textContent).toBe('A1');
    expect(part(el, 'icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(part(el, 'meta')?.textContent).toBe('new');
  });

  it('A05-F09 reflects dividers', async () => {
    const el = await make((e) => (e.dividers = true));
    expect(el.hasAttribute('dividers')).toBe(true);
  });

  it('A05-F13/F14 render header and footer rows outside the options', async () => {
    const el = await make((e) => {
      e.headerText = 'Pick one';
      e.footerText = '2 items';
    });
    expect(part(el, 'header')?.textContent.trim()).toBe('Pick one');
    expect(part(el, 'footer-text')?.textContent.trim()).toBe('2 items');
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(2);
  });

  it('A05-F16 explains why an option is disabled', async () => {
    const el = await make((e) => {
      e.disabledField = 'off';
      e.disabledReasonField = 'why';
    });
    expect(el.shadowRoot!.querySelectorAll('[part=reason]').length).toBe(1);
    expect(part(el, 'reason')?.textContent).toBe('Sold out');
  });

  it('A05-F18 truncation adds the full text as a tooltip', async () => {
    const el = await make((e) => (e.truncate = true));
    expect(part(el, 'option')?.getAttribute('title')).toBe('Alpha');
    expect(el.hasAttribute('truncate')).toBe(true);
  });

  it('A12-F02/F03 reflect popup placement and width', async () => {
    const el = await make((e) => {
      e.popupPlacement = 'top';
      e.listWidth = 'min';
    });
    expect(el.getAttribute('popup-placement')).toBe('top');
    expect(el.getAttribute('list-width')).toBe('min');
  });
});

describe('popup size and gap', () => {
  it('A12-F04/F05 map list-max-height and popup-gap to CSS variables', async () => {
    const el = await create((e) => {
      e.options = ['a'];
      e.listMaxHeight = 120;
      e.popupGap = 8;
    });
    expect(el.style.getPropertyValue('--war-autocomplete-max-height')).toBe(
      '120px',
    );
    expect(el.style.getPropertyValue('--war-autocomplete-gap')).toBe('8px');
    el.popupGap = undefined;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--war-autocomplete-gap')).toBe('');
  });

  it('A09-F10/F13 commit free text on blur only with allow-custom', async () => {
    const el = await create((e) => {
      e.options = ['Austria'];
      e.allowCustom = true;
      e.blurBehavior = 'commit';
    });
    await type(el, 'Narnia');
    input(el).dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(el.selectedValue).toBe('Narnia');
  });
});
