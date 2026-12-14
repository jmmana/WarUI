import { afterEach, describe, expect, it } from 'vitest';
import '../components/button/war-button.js';
import {
  hydrate,
  mountServerHtml,
  renderToString,
  shadowMarkup,
} from './ssr-test.js';

const mounted: Array<{ dispose(): void }> = [];
afterEach(() => mounted.splice(0).forEach((m) => m.dispose()));

describe('ssr-test helper', () => {
  it('renders a registered element with declarative shadow DOM', async () => {
    const markup = await renderToString({
      tag: 'war-button',
      children: 'Save',
    });
    expect(markup).toContain('<war-button');
    expect(markup).toMatch(/shadowroot(mode)?="open"/);
    expect(markup).toContain('Save');
  });

  it('writes attributes and skips false booleans', async () => {
    const markup = await renderToString({
      tag: 'war-button',
      attributes: { variant: 'solid', 'data-x': 'a"b', disabled: false },
    });
    expect(markup).toContain('variant="solid"');
    expect(markup).toContain('data-x="a&quot;b"');
    expect(markup).not.toMatch(/<war-button[^>]*disabled/);
  });

  it('binds properties before rendering', async () => {
    const markup = await renderToString({
      tag: 'war-button',
      properties: { loading: true },
      children: 'Go',
    });
    expect(markup).toContain('Go');
  });

  it('extracts the shadow markup from the server string', async () => {
    const markup = await renderToString({ tag: 'war-button' });
    expect(shadowMarkup(markup).length).toBeGreaterThan(0);
    expect(shadowMarkup('<p>none</p>')).toBe('');
  });

  it('mounts server markup and reports a missing tag', async () => {
    const markup = await renderToString({ tag: 'war-button' });
    const m = mountServerHtml(markup, 'war-button');
    mounted.push(m);
    expect(m.element.tagName).toBe('WAR-BUTTON');
    expect(() => mountServerHtml('<p></p>', 'war-button')).toThrow(
      /No <war-button>/,
    );
  });

  it('hydrates in happy-dom and keeps the light DOM', async () => {
    const h = await hydrate({ tag: 'war-button', children: 'Hello' });
    mounted.push(h);
    expect(h.element.textContent).toContain('Hello');
    expect(h.element.shadowRoot).not.toBeNull();
  });
});
