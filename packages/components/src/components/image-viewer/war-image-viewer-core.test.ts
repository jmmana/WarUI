import { describe, expect, it } from 'vitest';
import type { WarImageViewer } from './war-image-viewer.js';
import './war-image-viewer.js';

describe('WarImageViewer core', () => {
  it('renders core viewer without loading optional features', async () => {
    const el: WarImageViewer = document.createElement('war-image-viewer');
    el.items = [{ src: 'a.png', alt: 'Alpha' }];
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('[part="stage"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="image"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="toolbar"]')).toBeTruthy();
    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('tiles')).toBeUndefined();
    expect(feat('inspector')).toBeUndefined();
    expect(feat('editor')).toBeUndefined();
    expect(feat('panels')).toBeUndefined();
    expect(feat('overlays')).toBeUndefined();

    el.remove();
  });
});
