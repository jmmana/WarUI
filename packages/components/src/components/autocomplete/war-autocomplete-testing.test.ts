import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  getAutoCompleteAssertContract,
  computeAutoCompleteCaptureAnnouncements,
  createAutoCompleteAsyncMockSource,
  createAutoCompleteMockSource,
  getAutoCompleteDriver,
  getAutoCompleteGenerateOptions,
  getAutoCompleteRecordEvents,
  getAutoCompleteRecordSource,
  getAutoCompleteRunSourceContract,
} from './autocomplete-testing.js';
import { WarAutocomplete } from './war-autocomplete.js';

afterEach(() => document.body.replaceChildren());
const make = async (setup: (e: WarAutocomplete) => void) => {
  const el = new WarAutocomplete();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
};

describe('test tooling', () => {
  it('F09/F10 mock sources match, page and fail', async () => {
    const s = createAutoCompleteMockSource(['apple', 'banana'], {
      match: 'startsWith',
    });
    expect(await s({ query: 'b' })).toEqual(['banana']);
    const a = createAutoCompleteAsyncMockSource(['a1', 'a2', 'a3'], {
      pageSize: 2,
    });
    expect((await a({ query: 'a' })).nextCursor).toBe(2);
    const bad = createAutoCompleteAsyncMockSource(['x'], { failureRate: 1 });
    await expect(bad({ query: 'x' })).rejects.toThrow('mock failure');
  });
  it('F11 seeded data repeats for a seed', () => {
    expect(getAutoCompleteGenerateOptions({ count: 5, seed: 3 })).toEqual(
      getAutoCompleteGenerateOptions({ count: 5, seed: 3 }),
    );
    expect(getAutoCompleteGenerateOptions({ count: 5, seed: 3 })).not.toEqual(
      getAutoCompleteGenerateOptions({ count: 5, seed: 4 }),
    );
  });
  it('F12 recorder logs calls and aborts', async () => {
    const { source, calls } = getAutoCompleteRecordSource(
      createAutoCompleteMockSource(['a']),
    );
    const c = new AbortController();
    await source({ query: 'a', signal: c.signal });
    c.abort();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.aborted).toBe(true);
  });
  it('F22 contract kit accepts a conforming source and flags a broken one', async () => {
    expect(
      await getAutoCompleteRunSourceContract(createAutoCompleteMockSource(['a'])),
    ).toEqual([]);
    expect(
      (await getAutoCompleteRunSourceContract(() => 42)).length,
    ).toBeGreaterThan(0);
  });
  it('F01-F03 test ids derive from testId and option values', async () => {
    const el = await make((e) => {
      e.testId = 'country';
      e.options = ['One', 'Two'];
    });
    el.show();
    await el.updateComplete;
    expect(el.getAttribute('data-testid')).toBe('country');
    expect(
      el.shadowRoot!.querySelector('[data-testid=country-input]'),
    ).not.toBeNull();
    expect(
      el.shadowRoot!.querySelector('[data-testid=country-option-Two]'),
    ).not.toBeNull();
  });
  it('F04 testMode removes animation and debounce', async () => {
    const el = await make((e) => {
      e.animation = 'scale';
      e.testMode = true;
    });
    expect(el.debounce).toBe(0);
    expect(el.animation).toBe('none');
  });
  it('F05-F07 driver types, waits, navigates and selects', async () => {
    const el = await make((e) => {
      e.options = ['Alpha', 'Beta'];
    });
    const d = getAutoCompleteDriver(el);
    await d.type('a');
    await d.waitForOptions();
    await d.arrowDown();
    expect(d.getActiveOption()).toBe('Alpha');
    await d.selectOption('Alpha');
    expect(d.getValue()).toBe('Alpha');
    await d.clear();
    expect(d.getValue()).toBeNull();
  });
  it('F15 contract assertions pass on the real element', async () => {
    const el = await make((e) => {
      e.options = ['A'];
    });
    el.show();
    await el.updateComplete;
    expect(getAutoCompleteAssertContract(el.shadowRoot!)).toEqual([]);
  });
  it('F16/F24 announcement capture and event recorder', async () => {
    const el = await make((e) => {
      e.options = ['A', 'B'];
    });
    const ann = computeAutoCompleteCaptureAnnouncements(el.shadowRoot!);
    const rec = getAutoCompleteRecordEvents(el, ['open', 'close']);
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    el.hide();
    await el.updateComplete;
    expect(rec.events.map((e) => e.name)).toEqual(['open', 'close']);
    expect(ann.texts.length).toBeGreaterThan(0);
    ann.stop();
    rec.stop();
  });
  it('F23 out-of-order mock resolves later calls first', async () => {
    const s = createAutoCompleteAsyncMockSource(['a', 'b'], {
      outOfOrder: true,
    });
    const order: string[] = [];
    await Promise.all([
      s({ query: 'a' }).then(() => order.push('first')),
      s({ query: 'b' }).then(() => order.push('second')),
    ]);
    expect(order).toEqual(['second', 'first']);
  });
});
