import { afterEach, describe, expect, it } from 'vitest';
import { create, getEvents, handleClick } from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('DATE-A05-F23 a serializer hook that throws', () => {
  it('falls back to the canonical value and keeps picking', async () => {
    const el = await create({
      serializeValue: () => {
        throw new Error('no');
      },
    });
    const seen = getEvents(el, 'value-change');
    await handleClick(el, '2024-03-07');
    expect(el.getValue()).toEqual(new Date('2024-03-07T00:00:00.000Z'));
    expect(seen).toHaveLength(1);
  });
});

describe('what the hooks receive', () => {
  it('is the value and the mode of the picker', async () => {
    const seen: unknown[][] = [];
    const el = await create({
      mode: 'month',
      valueType: 'iso',
      value: '2024-03-01',
      parseValue: (raw: unknown, mode: string) => {
        seen.push(['parse', raw, mode]);
        return raw;
      },
      serializeValue: (value: unknown, mode: string) => {
        seen.push(['serialize', typeof value, mode]);
        return value;
      },
    });
    el.getValue();
    expect(seen).toContainEqual(['parse', '2024-03-01', 'month']);
    expect(seen.find(([kind]) => kind === 'serialize')?.[2]).toBe('month');
  });
});
