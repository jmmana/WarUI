// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { expect, it } from 'vitest';
import './war-tabs.js';

const items = [
  { value: 'a', label: 'Alpha', content: 'First', date: '2026-01-02' },
  { value: 'b', label: 'Beta', group: 'g', amount: 12, currency: 'EUR' },
];
const groups = [{ id: 'g', label: 'Group' }];

it('renders tabs with items and groups on the server', async () => {
  const markup = await collectResult(
    render(html`<war-tabs .items=${items} .groups=${groups}></war-tabs>`),
  );
  expect(markup).toContain('shadowrootmode');
  expect(markup).toContain('role="tablist"');
  expect(markup).toContain('Alpha');
  expect(markup).toContain('Beta');
  expect(markup).toContain('Group');
});

it('renders the other layouts and tools on the server', async () => {
  for (const layout of ['accordion', 'tabs'] as const) {
    const markup = await collectResult(
      render(
        html`<war-tabs
          .items=${items}
          layout=${layout}
          addable
          closable
          reorderable
          menu
          context-menu
          orientation="vertical"
          locale="es"
        ></war-tabs>`,
      ),
    );
    expect(markup).toContain('Alpha');
  }
});

it('renders empty and loading tabs on the server', async () => {
  const markup = await collectResult(
    render(html`<war-tabs></war-tabs><war-tabs loading></war-tabs>`),
  );
  expect(markup).toContain('role="status"');
});
