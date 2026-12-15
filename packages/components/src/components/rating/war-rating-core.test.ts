// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './war-rating.js';
import type { WarRating } from './war-rating.js';

// happy-dom has no ElementInternals.
HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;

describe('WarRating core without features', () => {
  it('renders and sets a value with no feature loaded', async () => {
    const el = document.createElement('war-rating') as WarRating;
    el.label = 'Quality';
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.item').length).toBe(5);
    el.setValue(3);
    expect(el.getValue()).toBe(3);
    el.remove();
  });
});
