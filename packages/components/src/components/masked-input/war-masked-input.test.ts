// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { applySlots, compileMask } from './mask-engine.js';
import { luhn, sampleValue } from './mask-presets.js';
import { warMaskedInputTestUtils as user } from './test-utils.js';
import { WarMaskedInput } from './war-masked-input.js';

async function field(
  props: Partial<WarMaskedInput> = {},
): Promise<WarMaskedInput> {
  const element = new WarMaskedInput();
  Object.assign(element, { label: 'Field' }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

const apply = (text: string, mask: string, options = {}) =>
  applySlots(text, compileMask(mask, options)).display;

describe('mask engine', () => {
  it('fills placeholders, literals, optional and repeated parts', () => {
    expect(apply('5551234', '999-9999')).toBe('555-1234');
    expect(apply('12ab', '9{1,3}-a{2}')).toBe('12-ab');
    expect(apply('12345', '999[ x99]')).toBe('123 x45');
  });

  it('keeps numeric blocks inside their range and pads', () => {
    const blocks = { h: { range: [0, 23] }, m: { range: [0, 59] } };
    const run = (text: string) => apply(text, '<h>:<m>', { blocks });
    expect(run('2359')).toBe('23:59');
    expect(run('930')).toBe('09:30');
    expect(run('1:30')).toBe('01:30');
    expect(run('29')).toBe('2');
  });
});

describe('presets', () => {
  it.each([
    'phone',
    'date',
    'time',
    'card',
    'expiry',
    'iban',
    'postal',
    'hex',
    'ipv4',
    'mac',
    'semver',
    'serial',
    'number',
  ])('accepts its own sample: %s', async (preset) => {
    const element = await field({ preset });
    user.type(element, sampleValue(preset));
    expect(element.maskComplete).toBe(true);
    expect(element.errors).toEqual([]);
  });

  it.each(['us-ssn', 'es-nif', 'br-cpf', 'co-nit'])(
    'checks identifiers: %s',
    async (idType) => {
      const element = await field({ preset: 'id', idType });
      element.setValue(sampleValue('id', { idType }));
      expect(element.errors).toEqual([]);
    },
  );

  it('validates check digits and groups amounts', async () => {
    expect(luhn('4111111111111111')).toBe(true);
    const card = await field({ preset: 'card' });
    user.type(card, '4111111111111112');
    expect(card.errors).toHaveLength(1);
    const money = await field({ preset: 'number' });
    user.type(money, '-1234567.891');
    expect(money.value).toBe('-1,234,567.89');
    expect(money.typedValue).toBe(-1234567.89);
  });
});

describe('war-masked-input', () => {
  it('exposes masked, raw and submitted values', async () => {
    const element = await field({ mask: '999-9999', submitValue: 'raw' });
    const seen: unknown[] = [];
    element.addEventListener('war-complete', (event) =>
      seen.push((event as CustomEvent).detail),
    );
    user.type(element, '5551234');
    await element.updateComplete;
    expect(element.value).toBe('555-1234');
    expect(element.rawValue).toBe('5551234');
    expect(seen).toEqual([
      { value: '555-1234', raw: '5551234', typed: '5551234' },
    ]);
  });

  it('deletes across literals, overwrites and undoes', async () => {
    let now = 0;
    const element = await field({ mask: '99-99', clock: () => (now += 1000) });
    user.type(element, '123');
    element.setSelectionRange(3, 3);
    user.backspace(element);
    expect(element.value).toBe('13');
    user.press(element, 'Insert');
    element.setSelectionRange(0, 0);
    user.type(element, '9');
    expect(element.value).toBe('93');
    element.undo();
    expect(element.value).toBe('13');
    element.redo();
    expect(element.value).toBe('93');
  });

  it('leaves slots empty when asked', async () => {
    const element = await field({ mask: '999', keepSlots: true });
    user.type(element, '123');
    element.setSelectionRange(2, 2);
    user.backspace(element);
    expect(element.value).toBe('1_3');
    expect(element.maskComplete).toBe(false);
  });

  it('steps a range group with the arrows', async () => {
    const element = await field({ preset: 'time', stepKeys: true });
    user.type(element, '2359');
    element.setSelectionRange(1, 1);
    user.press(element, 'ArrowUp');
    expect(element.value).toBe('00:59');
  });

  it('survives a throwing host function', async () => {
    const element = await field({
      mask: '99',
      validators: [
        () => {
          throw new Error('boom');
        },
      ],
    });
    user.type(element, '12');
    expect(element.errors).toEqual([]);
    expect(element.errorState).toBe('boom');
  });

  it('restores a draft until it expires', async () => {
    const data = new Map<string, string>();
    const draftStorage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    };
    const first = await field({ mask: '999', persistKey: 'k', draftStorage });
    user.type(first, '42');
    const second = await field({ mask: '999', persistKey: 'k', draftStorage });
    expect(second.value).toBe('42');
    const late = await field({
      mask: '999',
      persistKey: 'k',
      draftStorage,
      clock: () => Date.now() + 2 * 86_400_000,
    });
    expect(late.value).toBe('');
  });
});
