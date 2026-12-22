import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './icons/close.js';
import './icons/chevron-left.js';
import './war-icon.js';
import type { WarIcon } from './war-icon.js';

vi.mock('./icons/bell.js', () => {
  throw new Error('blocked');
});

async function mount(attributes: Record<string, string>): Promise<WarIcon> {
  const element = document.createElement('war-icon');
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const svgOf = (element: WarIcon) => element.shadowRoot!.querySelector('svg')!;

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.restoreAllMocks();
});

describe('war-icon', () => {
  it('draws an imported glyph at once and hides it from assistive tools', async () => {
    const svg = svgOf(await mount({ name: 'close' }));
    expect(svg.querySelector('path')!.getAttribute('d')).toContain('M6 6');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.hasAttribute('role')).toBe(false);
  });

  it('is an image with a name when labelled', async () => {
    const element = await mount({ name: 'close', label: 'Close dialog' });
    expect(svgOf(element).getAttribute('role')).toBe('img');
    expect(svgOf(element).getAttribute('aria-label')).toBe('Close dialog');
    expect(svgOf(element).hasAttribute('aria-hidden')).toBe(false);
    element.label = '';
    await element.updateComplete;
    expect(svgOf(element).getAttribute('aria-hidden')).toBe('true');
  });

  it('sizes the drawing from a name or a number of pixels', async () => {
    const element = await mount({ name: 'close', size: '18' });
    expect(svgOf(element).getAttribute('style')).toContain('inline-size:18px');
    element.size = 'sm';
    await element.updateComplete;
    expect(svgOf(element).getAttribute('style')).toContain(
      'var(--war-icon-size-sm,1rem)',
    );
  });

  it('marks only directional glyphs for right-to-left mirroring', async () => {
    const left = await mount({ name: 'chevron-left' });
    const close = await mount({ name: 'close' });
    expect(svgOf(left).classList.contains('directional')).toBe(true);
    expect(svgOf(close).classList.contains('directional')).toBe(false);
  });

  it('loads a glyph by name on demand', async () => {
    const element = await mount({ name: 'search' });
    expect(svgOf(element).querySelector('path')).not.toBeNull();
  });

  it('leaves an empty box and warns for an unknown name', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await mount({ name: 'constructor' });
    expect(svgOf(element)).not.toBeNull();
    expect(svgOf(element).querySelector('path')).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      '[war-icon] there is no icon named "constructor".',
    );
  });

  it('leaves an empty box and warns when the glyph fails to load', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await mount({ name: 'bell' });
    expect(svgOf(element).querySelector('path')).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      '[war-icon] the icon "bell" failed to load.',
    );
  });
});
