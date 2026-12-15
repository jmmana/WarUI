import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AutoCompleteBus,
  autoCompleteCreateHeadless,
  autoCompleteRecentPlugin,
  autoCompleteReduce,
  autoCompleteResolvePlugins,
  autoCompleteRunQuery,
  autoCompleteRunSelection,
} from './autocomplete-extend.js';
import { WarAutocomplete } from './war-autocomplete.js';

describe('extend helpers', () => {
  it('F15 bus on/off', () => {
    const b = new AutoCompleteBus();
    const f = vi.fn();
    const off = b.on('x', f);
    b.emit('x', 1);
    off();
    b.emit('x', 2);
    expect(f).toHaveBeenCalledOnce();
  });
  it('F16 query chain transforms and skips', () => {
    const trim = (q: string, next: (q: string) => string | null) =>
      next(q.trim());
    const min2 = (q: string, next: (q: string) => string | null) =>
      q.length < 2 ? null : next(q);
    expect(autoCompleteRunQuery([trim, min2], '  ab ')).toBe('ab');
    expect(autoCompleteRunQuery([trim, min2], ' a ')).toBeNull();
  });
  it('F18 selection chain maps and rejects', async () => {
    expect(
      await autoCompleteRunSelection([(v) => `${String(v)}!`], 'a'),
    ).toEqual({ value: 'a!' });
    expect(
      await autoCompleteRunSelection([() => ({ reject: 'no' })], 'a'),
    ).toEqual({ reject: 'no' });
  });
  it('F21 plugin ordering, requires and conflicts', () => {
    const r = autoCompleteResolvePlugins([
      { name: 'b', after: ['a'] },
      { name: 'a' },
      { name: 'c', requires: ['zzz'], conflicts: ['a'] },
    ]);
    expect(r.order.map((p) => p.name).indexOf('a')).toBeLessThan(
      r.order.map((p) => p.name).indexOf('b'),
    );
    expect(r.errors).toEqual(['c requires zzz', 'c conflicts with a']);
  });
  it('F22/F24 headless prop getters and reducer', () => {
    const h = autoCompleteCreateHeadless({
      items: [{ value: 1, label: 'One' }],
      stateReducer: (next, a) =>
        a.type === 'select' ? { ...next, open: true } : next,
    });
    h.dispatch({ type: 'open' });
    expect(h.getInputProps()['aria-expanded']).toBe('true');
    h.select(0);
    expect(h.state.open).toBe(true);
    expect(h.getOptionProps(0)['aria-selected']).toBe('true');
    expect(autoCompleteReduce(h.state, { type: 'close' }).open).toBe(false);
  });
  it('F20 sample plugin remembers selections', async () => {
    const p = autoCompleteRecentPlugin(2);
    await autoCompleteRunSelection([p.selectionMiddleware!], 'a');
    await autoCompleteRunSelection([p.selectionMiddleware!], 'b');
    await autoCompleteRunSelection([p.selectionMiddleware!], 'c');
    expect(p.recent()).toEqual(['c', 'b']);
  });
});

describe('element extension points', () => {
  afterEach(() => document.body.replaceChildren());
  async function make(setup: (e: WarAutocomplete) => void) {
    const el = new WarAutocomplete();
    el.options = ['Apple', 'Banana', 'Cherry'];
    setup(el);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  it('F07 before-open can be cancelled', async () => {
    const el = await make(() => undefined);
    el.addEventListener('war-before-open', (e) => e.preventDefault());
    el.show();
    await el.updateComplete;
    expect(
      el
        .shadowRoot!.querySelector('[part=input]')
        ?.getAttribute('aria-expanded'),
    ).toBe('false');
  });
  it('F04/F14 highlight-change and setHighlight', async () => {
    const el = await make(() => undefined);
    const seen: unknown[] = [];
    el.on('highlight-change', (d) => seen.push(d));
    el.show();
    await el.updateComplete;
    expect(el.setHighlight('Banana')).toBe(true);
    await el.updateComplete;
    expect(seen.length).toBeGreaterThan(0);
    expect(el.activeItem).toBe('Banana');
  });
  it('F17 results middleware shapes the list', async () => {
    const el = await make((e) => {
      e.resultsMiddleware = [
        (items) => items.filter((o) => o.label !== 'Banana'),
      ];
    });
    el.show();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(2);
  });
  it('F18 selection middleware rejects with an event', async () => {
    const el = await make((e) => {
      e.selectionMiddleware = [
        (v) => (v === 'Cherry' ? { reject: 'sold out' } : v),
      ];
    });
    const msgs: string[] = [];
    el.addEventListener('war-select-rejected', (e) =>
      msgs.push((e as CustomEvent<{ message: string }>).detail.message),
    );
    el.show();
    await el.updateComplete;
    el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[2]!.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(msgs).toEqual(['sold out']);
    expect(el.selectedValue).toBeNull();
  });
  it('F19 plugins install and extend', async () => {
    const installed = vi.fn();
    const el = await make((e) => {
      e.use({
        name: 'p',
        install: installed,
        queryMiddleware: (q, n) => n(q.toUpperCase()),
      });
    });
    await el.updateComplete;
    expect(installed).toHaveBeenCalledWith(el);
    expect(await el.getPluginErrors()).toEqual([]);
  });
});
