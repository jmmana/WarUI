// @vitest-environment node
import { describe, expect, it } from 'vitest';
import '../../ssr.js';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import './war-popover.js';

const markup = (value: unknown) => collectResult(render(value));

describe('war-popover server rendering', () => {
  it('renders a closed popover', async () => {
    expect(await markup(html`<war-popover></war-popover>`)).toContain('<war-popover');
  });

  it('renders an open popover', async () => {
    expect(await markup(html`<war-popover open></war-popover>`)).toContain('<war-popover');
  });
});
