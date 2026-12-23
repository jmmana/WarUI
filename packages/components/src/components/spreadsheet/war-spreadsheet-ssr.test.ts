// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { expect, it } from 'vitest';
import './war-spreadsheet.js';

it('renders the grid on the server, with text that is never HTML', async () => {
  const value = {
    sheets: [{ name: 'S', cells: { A1: '<b>x</b>', B1: 2 } }],
  };
  const markup = await collectResult(
    render(html`<war-spreadsheet .value=${value}></war-spreadsheet>`),
  );
  expect(markup).toContain('shadowroot');
  expect(markup).toContain('role="grid"');
  expect(markup).toContain('&lt;b&gt;x&lt;/b&gt;');
  expect(markup).not.toContain('<b>x</b>');
});
