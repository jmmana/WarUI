import { afterEach, describe, expect, it } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

async function make(
  setup: (el: WarMultiSelect) => void,
): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  el.options = ['Austria', 'Belgium', 'Brazil', 'Canada'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('element value contract', () => {
  it('beforeChange can veto', async () => {
    const el = await make((e) => {
      e.beforeChange = () => false;
    });
    expect(el.select('Austria')).toBe(false);
    expect(el.value).toEqual([]);
  });
  it('beforeChange can substitute', async () => {
    const el = await make((e) => {
      e.beforeChange = (next) =>
        next.includes('Brazil') ? ['Canada'] : undefined;
    });
    el.select('Austria');
    el.select('Brazil');
    expect(el.value).toEqual(['Canada']);
  });
  it('locked values survive deselect and clear', async () => {
    const el = await make((e) => {
      e.value = ['Austria', 'Belgium'];
      e.lockedValues = ['Austria'];
    });
    expect(el.deselect('Austria')).toBe(false);
    el.clear();
    expect(el.value).toEqual(['Austria']);
  });
  it('isOptionEqual treats equal values as one', async () => {
    const el = await make((e) => {
      e.isOptionEqual = (a, b) =>
        String(a).toLowerCase() === String(b).toLowerCase();
    });
    el.select('Austria');
    el.select('austria');
    expect(el.value).toHaveLength(1);
  });
  it('reorderable moves values', async () => {
    const el = await make((e) => {
      e.reorderable = true;
      e.value = ['Austria', 'Belgium', 'Brazil'];
    });
    expect(el.moveValue(0, 2)).toBe(true);
    expect(el.value).toEqual(['Belgium', 'Brazil', 'Austria']);
  });
  it('serialize and parse round trip', async () => {
    const el = await make((e) => {
      e.serialize = (v) => v.join('|');
      e.parse = (t) => t.split('|');
      e.value = ['Austria', 'Brazil'];
    });
    expect(el.toSerialized()).toBe('Austria|Brazil');
    expect(el.applySerialized('Canada|Belgium')).toBe(true);
    expect(el.value).toEqual(['Canada', 'Belgium']);
  });
});
