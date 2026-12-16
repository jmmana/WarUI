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
    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('tiles')).toBeUndefined();
    expect(feat('analysis')).toBeUndefined();
    expect(feat('panels')).toBeUndefined();
    expect(feat('overlays')).toBeUndefined();

    el.remove();
  });
});
