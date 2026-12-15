import { describe, expect, it } from 'vitest';
import type { WarDocumentViewer } from './war-document-viewer.js';
import './war-document-viewer.js';

describe('WarDocumentViewer core', () => {
  it('renders core viewer without loading optional features', async () => {
    const el: WarDocumentViewer = document.createElement('war-document-viewer');
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('[part="viewer"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="pages"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="empty"]')).toBeTruthy();
    expect(el.feature('password')).toBeUndefined();
    expect(el.feature('fallback')).toBeUndefined();
    expect(el.feature('fileDrop')).toBeUndefined();

    el.remove();
  });
});
