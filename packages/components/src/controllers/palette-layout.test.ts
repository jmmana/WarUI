import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PALETTE_LAYOUT,
  mustCloseNestedLayer,
  PALETTE_BACKDROPS,
  PALETTE_DENSITIES,
  PALETTE_LAYOUTS,
  PALETTE_MODES,
  PALETTE_WIDTHS,
  PaletteLayoutResolver,
  paletteConfigToDeclaration,
  paletteDeclarationToConfig,
  paletteDeclarationToHtml,
  resolveMode,
  resolvePaletteLayout,
  type PaletteLayoutConfig,
} from './palette-layout.js';

const config = (
  overrides: Partial<PaletteLayoutConfig> = {},
): PaletteLayoutConfig => ({ ...DEFAULT_PALETTE_LAYOUT, ...overrides });

describe('resolvePaletteLayout', () => {
  it('renders every mode x density x layout without duplicate regions', () => {
    for (const mode of PALETTE_MODES)
      for (const density of PALETTE_DENSITIES)
        for (const layout of PALETTE_LAYOUTS)
          for (const header of [false, true])
            for (const footer of [false, true]) {
              const resolved = resolvePaletteLayout(
                config({ mode, density, layout, header, footer }),
              );
              expect(new Set(resolved.regions).size).toBe(
                resolved.regions.length,
              );
              expect(resolved.regions).toContain('input');
              expect(resolved.regions).toContain('list');
              expect(resolved.regions.includes('header')).toBe(header);
              expect(resolved.regions.includes('footer')).toBe(footer);
              expect(resolved.density).toBe(density);
            }
  });

  it('keeps split layout in a modal with no fallback', () => {
    const resolved = resolvePaletteLayout(config({ layout: 'split' }));
    expect(resolved.layout).toBe('split');
    expect(resolved.fallbacks).toEqual([]);
    expect(resolved.regions).toEqual(['input', 'list', 'preview']);
  });

  it('falls back to single for split in a popover', () => {
    const resolved = resolvePaletteLayout(
      config({ mode: 'popover', layout: 'split', backdrop: 'none' }),
    );
    expect(resolved.layout).toBe('single');
    expect(resolved.fallbacks.map((item) => item.option)).toEqual(['layout']);
  });

  it('falls back to a collapsible preview for split in a sheet', () => {
    const resolved = resolvePaletteLayout(
      config({ mode: 'sheet', layout: 'split', width: 'full' }),
    );
    expect(resolved.layout).toBe('collapsible-preview');
    expect(resolved.regions).toEqual([
      'input',
      'list',
      'preview-toggle',
      'preview',
    ]);
  });

  it('uses a collapsible preview for split at a small width', () => {
    const resolved = resolvePaletteLayout(
      config({ mode: 'drawer', layout: 'split', width: 'sm' }),
    );
    expect(resolved.layout).toBe('collapsible-preview');
  });

  it('forces full width for a sheet and no backdrop for inline and popover', () => {
    const sheet = resolvePaletteLayout(config({ mode: 'sheet', width: 'md' }));
    expect(sheet.width).toBe('full');
    expect(sheet.fallbacks.map((item) => item.option)).toEqual(['width']);
    for (const mode of ['inline', 'popover'] as const) {
      const resolved = resolvePaletteLayout(config({ mode, backdrop: 'dim' }));
      expect(resolved.backdrop).toBe('none');
    }
    for (const backdrop of PALETTE_BACKDROPS)
      expect(
        resolvePaletteLayout(config({ mode: 'modal', backdrop })).backdrop,
      ).toBe(backdrop);
    expect(PALETTE_WIDTHS).toContain(sheet.width);
  });

  it('sets the container role per mode', () => {
    expect(resolvePaletteLayout(config({ mode: 'modal' })).role).toBe('dialog');
    expect(resolvePaletteLayout(config({ mode: 'drawer' })).role).toBe('dialog');
    expect(resolvePaletteLayout(config({ mode: 'sheet' })).role).toBe('dialog');
    expect(resolvePaletteLayout(config({ mode: 'inline' })).role).toBe('none');
    expect(resolvePaletteLayout(config({ mode: 'popover' })).role).toBe('none');
  });

  it('passes maxHeight through', () => {
    expect(resolvePaletteLayout(config({ maxHeight: '50vh' })).maxHeight).toBe(
      '50vh',
    );
    expect('maxHeight' in resolvePaletteLayout(config())).toBe(false);
  });
});

describe('auto mode', () => {
  it('resolves to a sheet on narrow viewports and a modal otherwise', () => {
    expect(resolveMode('auto', 390)).toBe('sheet');
    expect(resolveMode('auto', 1280)).toBe('modal');
    expect(resolveMode('drawer', 390)).toBe('drawer');
  });

  it('reports resolved mode changes but not the first resolution', () => {
    const onChange = vi.fn();
    const resolver = new PaletteLayoutResolver(onChange);
    resolver.update(config({ mode: 'auto' }), 1280);
    expect(onChange).not.toHaveBeenCalled();
    resolver.update(config({ mode: 'auto', density: 'compact' }), 1200);
    expect(onChange).not.toHaveBeenCalled();
    resolver.update(config({ mode: 'auto' }), 390);
    expect(onChange).toHaveBeenCalledWith({ from: 'modal', to: 'sheet' });
  });
});

describe('mustCloseNestedLayer', () => {
  it('closes an open nested layer before switching to inline', () => {
    expect(mustCloseNestedLayer('inline', true)).toBe(true);
    expect(mustCloseNestedLayer('inline', false)).toBe(false);
    expect(mustCloseNestedLayer('modal', true)).toBe(false);
  });
});

describe('declarative configuration', () => {
  it('round-trips every combination', () => {
    for (const mode of [...PALETTE_MODES, 'auto'] as const)
      for (const density of PALETTE_DENSITIES)
        for (const layout of PALETTE_LAYOUTS) {
          const original = config({
            mode,
            density,
            layout,
            maxHeight: '320px',
            backdrop: 'blur',
            header: true,
            footer: false,
          });
          const restored = paletteDeclarationToConfig(
            paletteConfigToDeclaration(original),
          );
          expect(restored).toEqual(original);
          expect(resolvePaletteLayout(restored, 800)).toEqual(
            resolvePaletteLayout(original, 800),
          );
        }
  });

  it('omits max-height when unset and renders slots in HTML', () => {
    const declaration = paletteConfigToDeclaration(
      config({ header: true, footer: true }),
    );
    expect('max-height' in declaration.attributes).toBe(false);
    const html = paletteDeclarationToHtml(declaration);
    expect(html).toContain('<war-command-palette mode="modal"');
    expect(html).toContain('<div slot="header"></div>');
    expect(html).toContain('<div slot="footer"></div>');
  });

  it('escapes attribute values and rejects invalid values', () => {
    const html = paletteDeclarationToHtml(
      paletteConfigToDeclaration(config({ maxHeight: '"><x' })),
    );
    expect(html).toContain('max-height="&quot;&gt;&lt;x"');
    expect(() =>
      paletteDeclarationToConfig({
        attributes: { density: 'huge' },
        slots: [],
      }),
    ).toThrow(TypeError);
  });

  it('uses defaults for missing attributes', () => {
    expect(
      paletteDeclarationToConfig({ attributes: {}, slots: [] }),
    ).toEqual(DEFAULT_PALETTE_LAYOUT);
  });
});