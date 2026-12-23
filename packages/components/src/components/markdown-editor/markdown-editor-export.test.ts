// MARK-A10-F20: the preview as HTML to take elsewhere.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { mdMake, mdRecord, mdType } from './md-test-kit.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

const value = `# The <b>plan</b>

- [x] done

![Logo](https://example.com/logo.png)

<script>alert(1)</script>

[bad](javascript:alert(1))
`;

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

const parse = (html: string) =>
  new DOMParser().parseFromString(html, 'text/html');

describe('preview export', () => {
  it('gives a fragment without editor attributes, unless asked', async () => {
    const el = await mdMake({ defaultValue: value, sourcePositions: true });
    const plain = await el.getPreviewHtml();
    expect(plain).not.toMatch(/data-(line|end|sourcepos|task-line)/);
    expect(plain).not.toMatch(/<script|href="javascript|<style|<!doctype/i);
    expect(plain).toContain('type="checkbox"');
    const mapped = await el.getPreviewHtml({ includeSourceMap: true });
    expect(mapped).toContain('data-line="0"');
    expect(mapped).toContain('data-sourcepos="1:1-1:');
  });

  it('gives a whole page with a title, a language and styles', async () => {
    const el = await mdMake({ defaultValue: value, lang: 'es' });
    const page = parse(await el.getPreviewHtml({ standalone: true }));
    expect(page.documentElement.lang).toBe('es');
    expect(page.title).toContain('plan');
    expect(page.querySelector('main h1')).not.toBeNull();
    expect(page.querySelector('img')!.getAttribute('alt')).toBe('Logo');
    expect(page.querySelector('style')!.textContent).toContain('.war-admonition');
    expect(page.querySelector('script')).toBeNull();
    const bare = await el.getPreviewHtml({
      standalone: true,
      inlineStyles: false,
    });
    expect(bare).not.toContain('<style');
  });

  it('names an empty document', async () => {
    const el = await mdMake({ defaultValue: '' });
    const page = parse(await el.getPreviewHtml({ standalone: true }));
    expect(page.title).not.toBe('');
  });

  it('writes pictures into the page', async () => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve(new Response(new Blob(['x'], { type: 'image/png' }))),
    );
    const el = await mdMake({ defaultValue: value });
    const html = await el.getPreviewHtml({ embedImages: true });
    expect(html).toContain('src="data:image/png;base64,');
  });

  it('keeps the address of a picture it cannot read, and says so', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('CORS')));
    const el = await mdMake({ defaultValue: value });
    const warnings = mdRecord(el, 'war-exportwarning');
    const html = await el.getPreviewHtml({ embedImages: true });
    expect(html).toContain('src="https://example.com/logo.png"');
    expect(warnings[0]!.detail).toEqual({
      urls: ['https://example.com/logo.png'],
    });
  });

  it('rejects when its code does not load, and works on the next call', async () => {
    const features = WarMarkdownEditor.features as unknown as Record<
      string,
      { load: () => Promise<unknown> }
    >;
    const real = features['export']!;
    let fail = true;
    features['export'] = {
      ...real,
      load: () =>
        fail ? Promise.reject(new Error('offline')) : real.load(),
    };
    const el = await mdMake({ defaultValue: 'a', mode: 'source' });
    await expect(el.getPreviewHtml()).rejects.toThrow('did not load');
    await mdType(el, 'b');
    fail = false;
    await expect(el.getPreviewHtml()).resolves.toContain('<p>b</p>');
    features['export'] = real;
  });
});
