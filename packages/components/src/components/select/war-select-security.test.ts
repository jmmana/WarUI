import { afterEach, describe, expect, it } from 'vitest';
import { $, create, labels, settle, type } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

const payloads = [
  '<b>bold</b>',
  '<img src=x onerror=alert(1)>',
  '<script>alert(1)</script>',
  '&amp; <!-- c -->',
];

describe('WarSelect security', () => {
  it('SELE-A29-F01 renders labels as text only', async () => {
    const el = await create({ options: payloads });
    el.show();
    await settle(el);
    expect(labels(el)).toEqual(payloads);
    expect(el.shadowRoot!.querySelector('img, script, b')).toBeNull();
  });

  it('SELE-A29-F02 shows the selected payload as text', async () => {
    const el = await create({ options: payloads, value: payloads[1] });
    expect(el.shadowRoot!.querySelector('img, script')).toBeNull();
    expect($(el, 'value').textContent.trim()).toBe(payloads[1]);
  });

  it('SELE-A29-F03 highlights matches without parsing markup', async () => {
    const el = await create({ options: payloads, searchable: true });
    el.show();
    await settle(el);
    await type(el, '<b>');
    expect(labels(el)).toEqual([payloads[0]]);
    expect(el.shadowRoot!.querySelector('b, img')).toBeNull();
  });

  it('SELE-A29-F04 treats regex characters literally', async () => {
    const options = ['a.b', 'axb', '(x)', 'c++', '[z]'];
    const el = await create({ options, searchable: true });
    el.show();
    await settle(el);
    for (const [query, expected] of [
      ['a.b', ['a.b']],
      ['(x', ['(x)']],
      ['c++', ['c++']],
      ['[', ['[z]']],
      ['\\', []],
      ['*', []],
    ] as const) {
      await type(el, query);
      expect(labels(el)).toEqual(expected);
    }
  });

  it('SELE-A29-F13 tolerates malformed options', async () => {
    const el = await create({
      options: [null, undefined, 42, {}, { label: 'Ok', value: 'ok' }, []],
    });
    el.show();
    await settle(el);
    expect(labels(el)).toContain('Ok');
  });

  it('SELE-A29-F15 resists hostile keys', async () => {
    const hostile = JSON.parse(
      '{"value":"__proto__","label":"proto","constructor":"x"}',
    ) as Record<string, unknown>;
    const el = await create({ options: [hostile, 'toString'] });
    el.show();
    await settle(el);
    expect(labels(el)).toEqual(['proto', 'toString']);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe('WarSelect state styling', () => {
  it('SELE-A16-F05 floats the label once there is a value or focus', async () => {
    const el = await create({ label: 'Fruit', floatingLabel: true });
    expect(el.hasAttribute('floating-label')).toBe(true);
    expect($(el, 'label').hasAttribute('data-float')).toBe(false);
    el.show();
    await settle(el);
    expect($(el, 'label').hasAttribute('data-float')).toBe(true);
    el.hide();
    el.setValue('apple');
    await settle(el);
    expect($(el, 'label').hasAttribute('data-float')).toBe(true);
  });

  it('SELE-A16-F15 reflects reserve-message for layout stability', async () => {
    const el = await create({ reserveMessage: true });
    expect(el.hasAttribute('reserve-message')).toBe(true);
  });
});
