// The split is laid out before the views arrive, so nothing moves when they do.
import { afterEach, describe, expect, it } from 'vitest';
import '../../ssr.js';
import { renderToString } from '../../test-support/ssr-test.js';
import { mdPart } from './md-test-kit.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

const views = (
  WarMarkdownEditor.features as unknown as Record<
    string,
    { load: () => Promise<unknown> }
  >
)['views']!;
const load = views.load;

afterEach(() => {
  views.load = load;
  document.body.replaceChildren();
});

const shares = 'style="--_source-grow:0.6;--_preview-grow:1.4"';

describe('split before the views load', () => {
  it('has the ratio and the room for the divider', async () => {
    views.load = () => new Promise(() => undefined);
    const el = document.createElement('war-markdown-editor');
    el.setAttribute('mode', 'split');
    el.setAttribute('default-split-ratio', '0.3');
    document.body.append(el);
    await new Promise((done) => setTimeout(done));
    const panes = mdPart(el, '.panes')!;
    expect(panes.style.getPropertyValue('--_source-grow')).toBe('0.6');
    const divider = mdPart(el, '.divider')!;
    expect(divider.style.visibility).toBe('hidden');
    expect(divider.getAttribute('role')).toBeNull();
    expect(mdPart(el, '[data-pane="plain"]')).not.toBeNull();
  });

  it('has them in the server render', async () => {
    for (const name of ['split-ratio', 'default-split-ratio']) {
      const markup = await renderToString({
        tag: 'war-markdown-editor',
        attributes: { mode: 'split', [name]: '0.3' },
      });
      expect(markup).toContain(shares);
    }
  });
});
