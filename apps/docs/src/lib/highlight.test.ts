// @vitest-environment node
import { codeToTokensBase } from 'shiki';
import { describe, expect, it } from 'vitest';
import { CODE_THEMES } from './code-themes.js';
import { findGrammar, highlight } from './highlight.js';

/** WCAG relative luminance of `#rrggbb`. */
function readLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05;
}

describe.each(['light', 'dark'] as const)('%s code theme', (name) => {
  const theme = CODE_THEMES[name];
  const background = theme.colors!['editor.background']!;
  const colors = new Set(
    [
      theme.colors!['editor.foreground'],
      ...theme.tokenColors!.map((rule) => rule.settings.foreground),
    ].filter((color): color is string => Boolean(color)),
  );

  it('keeps every token colour at 4.5:1 or more on its background', () => {
    const low = [...colors].filter((color) => {
      const pair = [readLuminance(color), readLuminance(background)];
      return Math.max(...pair) / Math.min(...pair) < 4.5;
    });
    expect([...colors].every((color) => /^#[\da-f]{6}$/i.test(color))).toBe(
      true,
    );
    expect(low).toEqual([]);
  });
});

describe('highlight', () => {
  it.each('ts tsx js html css vue razor cs json bash'.split(' '))(
    'colours %s',
    async (lang) => {
      expect(findGrammar(lang)).not.toBe('text');
      expect(await highlight('const a = "b";', lang)).toContain(
        '--shiki-light',
      );
    },
  );

  it('shows an unknown language as plain text, escaped', async () => {
    expect(findGrammar('nolang')).toBe('text');
    const html = await highlight('a </script> `${b}`', 'nolang');
    expect(html).toContain('&lt;/script>');
  });

  it('marks keywords in the one-colour scheme', async () => {
    const html = await highlight('const total = price;', 'ts');
    expect(html).toMatch(/--shiki-mono-font-weight:bold[^>]*>const ?</);
    expect(html).not.toMatch(/--shiki-mono-font-weight:bold[^>]*>\s*total/);
  });

  it('gives each token the colours of both themes', async () => {
    const source = 'const a: string = "b"; // c';
    for (const [name, theme] of Object.entries(CODE_THEMES)) {
      const [lines, html] = await Promise.all([
        codeToTokensBase(source, { lang: 'ts', theme }),
        highlight(source, 'ts'),
      ]);
      for (const token of lines.flat().filter((one) => one.content.trim()))
        expect(html).toContain(`--shiki-${name}:${token.color!.toLowerCase()}`);
    }
  });

  it('highlights identical code once', () => {
    expect(highlight('x', 'ts')).toBe(highlight('x', 'ts'));
  });
});
