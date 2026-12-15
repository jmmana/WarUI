import { describe, expect, it } from 'vitest';
import type { WarImageComparer } from './war-image-comparer.js';
import './war-image-comparer.js';

describe('WarImageComparer core', () => {
  it('renders core comparer without loading optional features', async () => {
    const el: WarImageComparer = document.createElement('war-image-comparer');
    el.beforeSrc = 'before.png';
    el.afterSrc = 'after.png';
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('[part="stage"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="divider"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="before"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="after"]')).toBeTruthy();
    expect(el.feature('tiles')).toBeUndefined();
    expect(el.feature('analysis')).toBeUndefined();
    expect(el.feature('panels')).toBeUndefined();
    expect(el.feature('overlays')).toBeUndefined();

    el.remove();
  });
});
