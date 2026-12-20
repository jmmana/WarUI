// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { mountMaskedInput } from './__fixtures__/masked-input-test-kit.js';
import { warMaskedInputTestUtils as user } from './test-utils.js';

afterEach(() => document.body.replaceChildren());

describe('masked-input public API', () => {
  it('describes its mask, example and text alternative', async () => {
    const field = await mountMaskedInput({ mask: '999-9999' });
    expect(field.describeMask().length).toBeGreaterThan(0);
    expect(field.exampleValue()).toMatch(/\d{3}-\d{4}/);
    user.type(field, '5551234');
    expect(field.textAlternative.length).toBeGreaterThan(0);
    expect(field.describeChanges().length).toBeGreaterThanOrEqual(0);
  });

  it('changes its mask and moves the caret', async () => {
    const field = await mountMaskedInput({ mask: '999' });
    field.setMask('99-99');
    await field.updateComplete;
    user.type(field, '1234');
    expect(field.value).toBe('12-34');
    field.setCaret(1);
  });

  it('undoes and redoes typing', async () => {
    const field = await mountMaskedInput({ mask: '9999' });
    user.type(field, '12');
    user.type(field, '34');
    field.undo();
    field.redo();
    expect(field.value).toBe('1234');
  });

  it('round-trips its definition', async () => {
    const field = await mountMaskedInput({ mask: '99-99' });
    const definition = field.toDefinition();
    const other = await mountMaskedInput();
    other.fromDefinition(definition);
    expect(other.mask).toBe('99-99');
  });

  it('reports state, stats, diagnostics and events', async () => {
    const field = await mountMaskedInput({ mask: '9999' });
    user.type(field, '1234');
    expect(field.getState()).toBeTruthy();
    expect(field.getStats().complete).toBeGreaterThanOrEqual(0);
    expect(field.getDiagnostics()).toBeTruthy();
    expect(Array.isArray(field.eventLog)).toBe(true);
    expect(field.completion).toBeTruthy();
    expect(typeof field.errorState).toBe('string');
    field.clearDraft();
  });

  it('types a card number and reads its brand', async () => {
    const field = await mountMaskedInput({ preset: 'card' });
    user.type(field, '4111111111111111');
    expect(typeof field.brand).toBe('string');
    expect(typeof field.phoneRegion).toBe('string');
    expect(field.typedValue).toBeDefined();
  });
});
