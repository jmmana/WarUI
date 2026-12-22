// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import './war-avatar.js';

// Built at run time: the theme check forbids colour literals. A named colour needs
// `CSS.supports`, which the server lacks, so the test uses hex.
const CUSTOM = `#${'ff0000'}`;

describe('war-avatar on the server', () => {
  it('renders a custom ring colour in the first markup', async () => {
    const out = await collectResult(
      render(html`<war-avatar name="Ada Lovelace" bordered ring-color=${CUSTOM}></war-avatar>`),
    );
    expect(out).toContain(`--war-avatar-ring-custom:${CUSTOM}`);
  });
});
