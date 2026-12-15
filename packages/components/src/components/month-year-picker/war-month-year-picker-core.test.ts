import { describe, expect, it } from 'vitest';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import './war-month-year-picker.js';

describe('WarMonthYearPicker core', () => {
  it('renders core picker without loading optional features', async () => {
    const el: WarMonthYearPicker = document.createElement(
      'war-month-year-picker',
    );
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('[part="control"]')).toBeTruthy();
    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('multi')).toBeUndefined();
    expect(feat('range')).toBeUndefined();

    el.remove();
  });
});
