import { afterEach, describe, expect, it } from 'vitest';
import './war-select.js';
import type { WarSelect } from './war-select.js';
import { normalizeSelectOptions } from './select-data.js';

async function make(props: Record<string, unknown>): Promise<WarSelect> {
  const el = document.createElement('war-select') as WarSelect;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const shown = (el: WarSelect) =>
  el.shadowRoot!.querySelector('[part=value]')?.textContent?.trim();
const events = (el: WarSelect, name: string) => {
  const seen: unknown[] = [];
  el.addEventListener(name, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

describe('war-select data sources', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('reads maps and objects', async () => {
    const el = await make({ options: new Map([[1, 'One']]), value: 1 });
    expect(shown(el)).toBe('One');
    el.options = { live: 'Published' };
    el.value = 'live';
    await el.updateComplete;
    expect(shown(el)).toBe('Published');
  });

  it('coerces values only on request', async () => {
    const options = [{ value: 3, label: 'Three' }];
    const el = await make({ options, value: '3' });
    expect(shown(el)).toBe('3');
    el.valueCoercion = 'loose';
    await el.updateComplete;
    expect(shown(el)).toBe('Three');
  });

  it('normalizes and handles duplicates', () => {
    expect(normalizeSelectOptions(['a', 'a']).warnings[0]?.indices).toEqual([
      0, 1,
    ]);
    expect(
      normalizeSelectOptions(['a', 'a'], { duplicatePolicy: 'keep-first' })
        .options,
    ).toHaveLength(1);
    expect(() =>
      normalizeSelectOptions(['a', 'a'], { duplicatePolicy: 'throw' }),
    ).toThrow();
  });

  it('applies the orphan policy', async () => {
    const el = await make({
      options: ['a', 'b'],
      value: 'a',
      orphanPolicy: 'keep',
    });
    el.options = ['b'];
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=orphan]')).toBeTruthy();
    el.options = ['a', 'b'];
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=orphan]')).toBeNull();
    el.orphanPolicy = 'fallback';
    el.orphanFallbackValue = 'b';
    const changes = events(el, 'war-change');
    el.options = ['b'];
    await el.updateComplete;
    expect(el.value).toBe('b');
    expect(changes[0]).toMatchObject({ reason: 'orphaned' });
  });

  it('subscribes once and unsubscribes', async () => {
    let live = 0;
    let push: (v: unknown[]) => void = () => undefined;
    const source = {
      subscribe(o: { next(v: unknown[]): void }) {
        live++;
        push = (v) => o.next(v);
        o.next(['x']);
        return () => live--;
      },
    };
    const el = await make({ options: source, value: 'x', diffMode: 'full' });
    const diffs = events(el, 'war-options-change');
    expect(live).toBe(1);
    push(['x', 'y']);
    await el.updateComplete;
    expect(diffs[0]).toMatchObject({ added: ['y'] });
    el.options = ['x'];
    await el.updateComplete;
    expect(live).toBe(0);
  });

  it('reads getters and promises again on refresh', async () => {
    const list = ['a'];
    const el = await make({ options: () => list, value: 'b' });
    list.push('b');
    el.refreshOptions();
    await el.updateComplete;
    expect(el.selectedOption).toBe('b');
    el.options = Promise.resolve([{ value: 'b', label: 'Bee' }]);
    await el.updateComplete;
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(shown(el)).toBe('Bee');
  });

  it('loads through a data adapter', async () => {
    const el = await make({
      dataAdapter: {
        load: () => Promise.resolve({ rows: ['q'] }),
        map: (raw: { rows: string[] }) => raw.rows,
      },
    });
    el.show();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[part=option]')).toHaveLength(1);
  });
});
