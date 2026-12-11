import { describe, expect, test } from 'vitest';
import {
  createFieldBinding,
  useWarDateField,
  warDatePickerAccessor,
  warDatePickerController,
  type FieldElement,
} from './form-bindings.js';

function fake(): FieldElement & EventTarget {
  const target = new EventTarget();
  return Object.assign(target, {
    value: undefined,
    validity: {},
  });
}
const changed = (el: EventTarget) =>
  el.dispatchEvent(new Event('war-value-change'));

describe('field binding', () => {
  test('tracks dirty on change and touched on focusout', () => {
    const el = fake();
    const b = createFieldBinding(el);
    expect(b.meta()).toMatchObject({ touched: false, dirty: false });
    el.value = '2024-03-15';
    changed(el);
    el.dispatchEvent(new Event('focusout'));
    expect(b.meta()).toMatchObject({ touched: true, dirty: true, valid: true });
    el.value = undefined;
    changed(el);
    expect(b.meta().dirty).toBe(false);
  });
  test('maps validity flags to Angular error keys', () => {
    const el = fake();
    (el.validity as Record<string, boolean>).valueMissing = true;
    const a = warDatePickerAccessor(el);
    expect(a.validate()).toEqual({ required: true });
    (el.validity as Record<string, boolean>).valueMissing = false;
    (el.validity as Record<string, boolean>).rangeOverflow = true;
    expect(a.validate()).toEqual({ max: true });
  });
  test('accessor forwards writes, changes, touch and disabled state', () => {
    const el = fake();
    const a = warDatePickerAccessor(el);
    const seen: unknown[] = [];
    let touched = 0;
    a.registerOnChange((v) => seen.push(v));
    a.registerOnTouched(() => touched++);
    a.writeValue('2024-01-01');
    expect(el.value).toBe('2024-01-01');
    el.value = '2024-02-02';
    changed(el);
    el.dispatchEvent(new Event('focusout'));
    a.setDisabledState(true);
    expect(seen).toEqual(['2024-02-02']);
    expect([touched, el.disabled]).toEqual([1, true]);
  });
  test('React controller reports field state and error', () => {
    const el = fake();
    const c = warDatePickerController(el);
    c.field.onChange('2024-05-05');
    c.field.onBlur();
    expect(c.fieldState()).toMatchObject({
      isDirty: true,
      isTouched: true,
      invalid: false,
    });
    (el.validity as Record<string, boolean>).badInput = true;
    expect(c.fieldState().error?.type).toBe('badInput');
  });
  test('Vue field exposes meta and resets', () => {
    const el = fake();
    const f = useWarDateField(el);
    f.handleChange('2024-05-05');
    expect(f.meta).toEqual({ touched: false, dirty: true, valid: true });
    f.resetField();
    expect(f.meta.dirty).toBe(false);
    expect(f.value).toBeUndefined();
  });
});
