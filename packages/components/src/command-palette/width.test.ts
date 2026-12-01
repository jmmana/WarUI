import { describe, expect, it, vi } from 'vitest';
import { resolveWidth, resolveWidthPx, WIDTH_PRESETS } from './width.js';

const env = { viewportWidth: 1000, viewportHeight: 800 };

describe('width presets', () => {
  it('maps every preset to its documented token value', () => {
    for (const [name, value] of Object.entries(WIDTH_PRESETS)) {
      const { css, preset } = resolveWidth({ mode: 'drawer', width: name }, env);
      expect(preset).toBe(name);
      expect(css).toBe(`var(--war-command-palette-width-${name}, ${value})`);
    }
  });

  it('uses md when width is unset', () => {
    expect(resolveWidth({ mode: 'drawer' }, env).preset).toBe('md');
  });
});

describe('width clamping', () => {
  it('raises a narrow custom width to minWidth', () => {
    expect(
      resolveWidthPx(
        { mode: 'drawer', width: '10rem', minWidth: '20rem' },
        env,
      ),
    ).toBe(320);
  });

  it('lowers a wide custom width to maxWidth', () => {
    expect(
      resolveWidthPx(
        { mode: 'drawer', width: '100rem', maxWidth: '50rem' },
        env,
      ),
    ).toBe(800);
  });

  it('keeps width between min and max', () => {
    const px = resolveWidthPx(
      { mode: 'drawer', width: '30rem', minWidth: '20rem', maxWidth: '40rem' },
      env,
    );
    expect(px).toBe(480);
  });

  it('lets maxWidth win and warns when minWidth is greater', () => {
    const warn = vi.fn();
    const options = {
      mode: 'drawer' as const,
      width: '30rem',
      minWidth: '600px',
      maxWidth: '400px',
      warn,
    };
    expect(resolveWidthPx(options, env)).toBe(400);
    resolveWidth(options, env);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('builds a css expression where maxWidth is outermost', () => {
    expect(
      resolveWidth(
        { mode: 'drawer', width: 'lg', minWidth: '20rem', maxWidth: '90vw' },
        env,
      ).css,
    ).toBe('min(max(var(--war-command-palette-width-lg, 40rem), 20rem), 90vw)');
  });

  it('keeps modal width inside the viewport minus 16px', () => {
    const options = { mode: 'modal' as const, width: '600px' };
    expect(resolveWidthPx(options, { ...env, viewportWidth: 500 })).toBe(484);
    expect(
      resolveWidthPx({ ...options, minWidth: '800px' }, { ...env, viewportWidth: 500 }),
    ).toBe(484);
    expect(resolveWidth(options, env).css).toBe(
      'min(600px, calc(100vw - 16px))',
    );
  });
});

describe('invalid input', () => {
  it.each(['banana', '-5px', 'calc(', '', '12'])(
    'falls back to md for %j',
    (width) => {
      expect(resolveWidth({ mode: 'modal', width }, env).preset).toBe('md');
    },
  );

  it('ignores invalid bounds', () => {
    expect(
      resolveWidth({ mode: 'drawer', width: '20rem', minWidth: 'x', maxWidth: 'y' }, env)
        .css,
    ).toBe('20rem');
  });
});

describe('mode precedence', () => {
  it('ignores width in sheet mode', () => {
    expect(resolveWidth({ mode: 'sheet', width: 'xl' }, env)).toEqual({
      css: undefined,
      ignored: true,
    });
    expect(resolveWidthPx({ mode: 'sheet', width: 'xl' }, env)).toBeUndefined();
  });

  it('matches the anchor in popover mode only when width is unset', () => {
    const base = { mode: 'popover' as const, matchAnchorWidth: true, anchorWidth: 300 };
    expect(resolveWidth(base, env).css).toBe('300px');
    expect(resolveWidth({ ...base, width: 'lg' }, env).preset).toBe('lg');
  });

  it('clamps an anchor-matched width with the bounds', () => {
    expect(
      resolveWidthPx(
        { mode: 'popover', matchAnchorWidth: true, anchorWidth: 300, minWidth: '400px' },
        env,
      ),
    ).toBe(400);
  });
});