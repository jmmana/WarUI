// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import './war-tree-view.js';

const items = [
  { id: 'a', label: 'Animals', children: [{ id: 'c', label: 'Cat' }] },
  { id: 'p', label: 'Plants' },
];

describe('war-tree-view on the server', () => {
  it('renders the open rows with their ARIA state', async () => {
    const out = await collectResult(
      render(
        html`<war-tree-view
          .items=${items}
          .defaultExpandedKeys=${['a']}
        ></war-tree-view>`,
      ),
    );
    expect(out).toContain('role="tree"');
    expect(out.match(/role="treeitem"/g)).toHaveLength(3);
    expect(out).toContain('Cat');
  });
});
