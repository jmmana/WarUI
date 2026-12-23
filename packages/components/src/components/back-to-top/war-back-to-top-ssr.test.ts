// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { expect, it } from 'vitest';
import './war-back-to-top.js';

it('renders the button on the server, with its name and description', async () => {
  const markup = await collectResult(
    render(html`<war-back-to-top></war-back-to-top>`),
  );
  expect(markup).toContain('shadowrootmode');
  expect(markup).toContain('part="base"');
  expect(markup).toContain('aria-label="Back to top"');
});

it('renders the optional parts on the server', async () => {
  const markup = await collectResult(
    render(html`<war-back-to-top
      show-label
      progress
      tooltip="Up"
      sections="h2"
      badge="3"
      locale="es"
      container="#panel"
      avoid="#chat"
      lazy-parts
    ></war-back-to-top>`),
  );
  expect(markup).toContain('part="ring"');
  expect(markup).toContain('part="section-controls"');
  expect(markup).toContain('part="tooltip"');
});
