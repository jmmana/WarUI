import { closeIcon } from '@warlockcode/warui/components/icon/icons/close';
import { logoutIcon } from '@warlockcode/warui/components/icon/icons/logout';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { WarIconSvg } from './war-icon-svg.js';

describe('WarIconSvg', () => {
  it('prerenders plain SVG with no custom element', () => {
    const markup = renderToStaticMarkup(
      createElement(WarIconSvg, {
        icon: closeIcon,
        size: 18,
        className: 'extra',
      }),
    );
    expect(markup).toMatch(/^<svg[^>]*aria-hidden="true"/);
    expect(markup).toContain(closeIcon.path);
    expect(markup).toContain('class="war-icon extra"');
    expect(markup).toContain('width="18"');
    expect(markup).not.toContain('war-icon>');
  });

  it('names a labelled icon, escapes it and mirrors in rtl', () => {
    const markup = renderToStaticMarkup(
      createElement(WarIconSvg, {
        icon: logoutIcon,
        label: '"><b>',
        direction: 'rtl',
      }),
    );
    expect(markup).toContain('role="img"');
    expect(markup).not.toContain('<b>');
    expect(markup).toContain('matrix(-1 0 0 1 24 0)');
  });
});
