// @vitest-environment node
import { describe, expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString } from '../../test-support/ssr-test.js';

const render = (properties: Record<string, unknown>) =>
  renderToString({
    tag: 'war-bar-chart',
    properties: {
      data: [{ category: 'A very long category name indeed', value: 4 }],
      ...properties,
    },
  });

describe('war-bar-chart titles on a server', () => {
  it('renders the accessible name and description, escaped', async () => {
    const markup = await render({ label: 'Sales <2025> & more' });
    expect(markup).toMatch(
      /<title id="[^"]+-title">Sales &lt;2025&gt; &amp; more<\/title>/,
    );
    expect(markup).toMatch(/<desc id="[^"]+-desc">/);
  });

  it('renders the tooltips of annotations, bands and lines', async () => {
    const markup = await render({
      referenceLines: [{ value: 2, tooltip: 'Target' }],
      bands: [{ from: 1, to: 3, tooltip: 'Range' }],
      annotations: [
        {
          id: 'n',
          type: 'text',
          anchor: { category: 'A very long category name indeed', value: 4 },
          text: 'Peak',
          tooltip: 'Highest',
        },
      ],
    });
    for (const text of ['Target', 'Range', 'Highest'])
      expect(markup).toContain(`<title>${text}</title>`);
  });
});
