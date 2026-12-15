import { describe, expect, it } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

describe('WarDateTimePicker core', () => {
  it('renders core picker without loading optional features', async () => {
    const el = document.createElement(
      'war-date-time-picker',
    ) as WarDateTimePicker;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('[part="base"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="input"]')).toBeTruthy();
    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('zones')).toBeUndefined();
    expect(feat('compare')).toBeUndefined();
    expect(feat('presets')).toBeUndefined();

    el.remove();
  });
});
