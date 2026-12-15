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
    expect(el.feature('tiles')).toBeUndefined();
    expect(el.feature('inspector')).toBeUndefined();
    expect(el.feature('editor')).toBeUndefined();
    expect(el.feature('panels')).toBeUndefined();
    expect(el.feature('overlays')).toBeUndefined();

    el.remove();
  });
});
