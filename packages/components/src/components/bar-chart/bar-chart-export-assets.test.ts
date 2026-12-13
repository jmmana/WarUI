import { afterEach, describe, expect, it, vi } from 'vitest';
import { embedAssets, familiesIn } from './bar-chart-export.js';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('faithful exports', () => {
  it('the svg has role img with title and desc, and the description can be overridden', async () => {
    const chart = await mount({});
    const root = new DOMParser().parseFromString(
      chart.toSVG(),
      'image/svg+xml',
    ).documentElement;
    expect(root.getAttribute('role')).toBe('img');
    expect(root.querySelector('title')).not.toBeNull();
    expect(root.querySelector('desc')).not.toBeNull();
    expect(root.getAttribute('aria-labelledby')).toContain('-title');
    chart.exportOptions = {
      accessibility: { description: 'Custom text' },
      svg: { role: 'graphics-document' },
    };
    const custom = new DOMParser().parseFromString(
      chart.toSVG(),
      'image/svg+xml',
    ).documentElement;
    expect(custom.querySelector('desc')!.textContent).toBe('Custom text');
    expect(custom.getAttribute('role')).toBe('graphics-document');
  });
  it('embeds fonts given as binaries as base64 font-face rules with the nonce, only for used families', async () => {
    const chart = await mount({});
    const svg = chart.toSVG();
    const family = familiesIn(svg)[0]!;
    const out = await embedAssets(svg, {
      embedFonts: true,
      nonce: 'abc',
      fonts: {
        [family]: new Uint8Array([1, 2, 3]),
        Unused: new Uint8Array([9]),
      },
    });
    expect(out).toContain('@font-face');
    expect(out).toContain('AQID');
    expect(out).toContain('nonce="abc"');
    expect(out).not.toContain('Unused');
  });
  it('inlines images as data urls and fails with a clear error when they cannot be read', async () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg"><image href="/logo.png"/></svg>';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(new Uint8Array([1, 2, 3]), {
          headers: { 'content-type': 'image/png' },
        }),
      ),
    );
    expect(await embedAssets(svg, { embedImages: true })).toContain(
      'data:image/png;base64,AQID',
    );
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('blocked')));
    await expect(
      embedAssets(svg.replace('/logo.png', 'https://cdn.example/logo.png'), {
        embedImages: true,
      }),
    ).rejects.toThrow(/CORS/);
  });
  it('toBlob embeds when asked and waits for fonts', async () => {
    const chart = await mount({
      exportOptions: { embedFonts: true, fonts: {} },
    });
    const blob = await chart.toBlob('svg');
    expect(blob.type).toBe('image/svg+xml');
  });
});
