// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { closeIcon } from './icons/close.js';
import { logoutIcon } from './icons/logout.js';
import { loadIcon } from './icon-load.js';
import { renderIconSvg } from './icon-svg.js';
import './war-icon.js';

const NAMES = [
  'dashboard',
  'quote',
  'projects',
  'agents',
  'usage',
  'users',
  'settings',
  'providers',
  'models',
  'chevron-left',
  'chevron-right',
  'chevron-down',
  'bell',
  'globe',
  'token',
  'menu',
  'close',
  'download',
  'filter',
  'reset',
  'alert',
  'check',
  'clock',
  'ban',
  'x',
  'arrow-left',
  'arrow-right',
  'layers',
  'table',
  'lock',
  'sparkle',
  'search',
  'offline',
  'upload',
  'file',
  'chat',
  'eye',
  'eye-off',
  'logout',
];

describe('icon glyphs', () => {
  it('has every name of the list, on whole or half units', async () => {
    for (const name of NAMES) {
      const glyph = await loadIcon(name);
      expect(glyph?.name, name).toBe(name);
      const numbers = glyph!.path.match(/(\d+\.\d+|\d+|\.\d+)/g)!.map(Number);
      expect(
        numbers.filter((value) => (value * 2) % 1),
        name,
      ).toEqual([]);
    }
  });
});

describe('renderIconSvg', () => {
  it('returns a decorative drawing that inherits the text colour', () => {
    const markup = renderIconSvg(closeIcon);
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('stroke="currentColor"');
    expect(markup).toContain('width="24"');
  });

  it('escapes every value, so none can add markup', () => {
    const attack = '"><script>alert(1)</script>';
    const markup = renderIconSvg(
      { name: 'evil', path: attack, directional: false },
      { label: attack, class: attack, size: attack as never },
    );
    expect(markup).not.toContain('<script');
    expect(markup.match(/<\/?[a-z]/g)).toEqual(['<s', '<p', '</s']);
    expect(markup).toContain('&quot;&gt;&lt;script&gt;');
    expect(markup).toContain('width="24"');
  });

  it('names a labelled drawing and mirrors directional ones', () => {
    expect(renderIconSvg(closeIcon, { label: 'Close' })).toContain(
      'role="img" aria-label="Close"',
    );
    expect(renderIconSvg(logoutIcon, { direction: 'rtl' })).toContain(
      'matrix(',
    );
    expect(renderIconSvg(closeIcon, { direction: 'rtl' })).not.toContain(
      'matrix(',
    );
  });
});

describe('war-icon on the server', () => {
  it('renders the path of an imported glyph', () => {
    const markup = collectResultSync(
      render(html`<war-icon name="close" label="Close"></war-icon>`),
    );
    expect(markup).toContain(closeIcon.path);
    expect(markup).toContain('aria-label="Close"');
  });
});
