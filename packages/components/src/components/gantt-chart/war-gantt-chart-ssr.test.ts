// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import './full.js';

const tasks = [
  { id: 'a', name: 'Design', start: '2027-03-01', duration: 3 },
  { id: 'b', name: 'Build', start: '2027-03-04', duration: 3 },
];

describe('war-gantt-chart on the server', () => {
  it('renders the tree grid with its rows and links', async () => {
    const out = await collectResult(
      render(
        html`<war-gantt-chart
          .tasks=${tasks}
          .dependencies=${[{ from: 'a', to: 'b' }]}
          today="2027-03-02"
        ></war-gantt-chart>`,
      ),
    );
    expect(out).toContain('role="treegrid"');
    expect(out.match(/role="row"/g)).toHaveLength(6);
    expect(out).toContain('Design');
    expect(out).toContain('finish to start');
  });
});
