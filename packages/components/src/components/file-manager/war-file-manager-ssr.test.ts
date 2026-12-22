// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import './full.js';

const items = [
  { id: 'd', name: 'Documents', kind: 'folder' as const, children: [] },
  { id: 'a', name: 'a.txt', size: 1 },
];

describe('war-file-manager on the server', () => {
  it('renders the rows and the folder tree', async () => {
    const out = await collectResult(
      render(html`<war-file-manager .items=${items}></war-file-manager>`),
    );
    expect(out).toContain('role="grid"');
    expect(out).toContain('Documents');
    expect(out).toContain('war-tree-view');
  });
});
