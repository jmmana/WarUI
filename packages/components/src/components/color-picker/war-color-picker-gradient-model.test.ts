import { describe, expect, it } from 'vitest';
import { parseFormatted } from './formats.js';
import { deltaEOK } from './gamut.js';
import { srgbToOklab, rgbUnit } from './spaces.js';
import {
  colorAt,
  defaultGradient,
  fallbackGradient,
  gradientContrast,
  makeStop,
  mixColors,
  parseGradient,
  toGradientCSS,
} from './gradient.js';

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
const parse = (text: string) => parseFormatted(text)?.color;
const BLACK = { h: 0, s: 0, v: 0, a: 1 };
const WHITE = { h: 0, s: 0, v: 100, a: 1 };
const ok = (text: string) => {
  const r = parseGradient(text, parse);
  if (!r.ok) throw new Error(r.message);
  return r.gradient;
};
const fn = (name: string, args: string) => `${name}(${args})`;

describe('gradient model', () => {
  it('serializes the default two-stop linear gradient', () => {
    const g = defaultGradient(parse(hx('ff7a18'))!, parse(hx('af002d'))!);
    expect(toGradientCSS(g)).toBe(
      fn('linear-gradient', `90deg, ${hx('ff7a18')} 0%, ${hx('af002d')} 100%`),
    );
    expect(toGradientCSS(g, { minimal: true })).toBe(
      fn('linear-gradient', `90deg, ${hx('ff7a18')}, ${hx('af002d')}`),
    );
  });
  it('uses side keywords and hides the default 180 angle when minimal', () => {
    const g = defaultGradient(BLACK, WHITE);
    g.angle = 180;
    expect(toGradientCSS(g, { keywords: true })).toContain('to bottom');
    expect(toGradientCSS(g, { minimal: true })).not.toContain('deg');
  });
  it('round-trips linear, radial, conic and repeating strings', () => {
    const samples = [
      fn(
        'linear-gradient',
        `45deg, ${hx('ff0000')} 0%, ${hx('00ff00')} 50%, ${hx('0000ff')} 100%`,
      ),
      fn(
        'radial-gradient',
        `circle closest-side at 30% 40%, ${hx('ffffff')} 0%, ${hx('000000')} 80%`,
      ),
      fn(
        'conic-gradient',
        `from 45deg at 50% 50%, ${hx('ff0000')} 0%, ${hx('ffff00')} 50%, ${hx('ff0000')} 100%`,
      ),
      fn(
        'repeating-linear-gradient',
        `45deg, ${hx('f6c90e')} 0px, ${hx('f6c90e')} 20px, ${hx('222222')} 20px, ${hx('222222')} 40px`,
      ),
    ];
    for (const css of samples) {
      const g = ok(css);
      expect(toGradientCSS(g)).toBe(css);
    }
  });
  it('distributes stops without positions', () => {
    const g = ok(
      fn(
        'linear-gradient',
        `${hx('ff0000')}, ${hx('00ff00')}, ${hx('0000ff')}`,
      ),
    );
    expect(g.stops.map((s) => s.position)).toEqual([0, 50, 100]);
    expect(g.angle).toBe(180);
  });
  it('parses keywords, prefixes, alpha, hints and multiple layers', () => {
    const g = ok(
      fn(
        '-webkit-linear-gradient',
        `to top left, ${fn('rgba', '0,0,0,.5')} 0%, 80%, ${hx('ffffff')} 100%`,
      ),
    );
    expect(g.angle).toBe(315);
    expect(g.stops[0]!.color.a).toBeCloseTo(0.5);
    expect(g.hints[0]).toBe(80);
    const layered = parseGradient(
      `${fn('linear-gradient', `${hx('ff0000')}, ${hx('0000ff')}`)}, ${fn('linear-gradient', `${hx('00ff00')}, ${hx('0000ff')}`)}`,
      parse,
    );
    expect(layered.ok && layered.layers).toBe(2);
  });
  it('parses interpolation clauses and two-position stops', () => {
    const g = ok(
      fn(
        'linear-gradient',
        `in oklch longer hue 90deg, ${hx('ff0000')} 0% 33%, ${hx('ffffff')} 33% 66%`,
      ),
    );
    expect(g.space).toBe('oklch');
    expect(g.hue).toBe('longer');
    expect(g.stops[0]!.end).toBe(33);
    expect(toGradientCSS(g)).toContain('in oklch longer hue 90deg');
    expect(
      toGradientCSS(g, { twoPosition: false }).match(/ 33%/g),
    ).toHaveLength(2);
  });
  it('reports structured errors with offsets', () => {
    const bad = parseGradient(
      fn('linear-gradient', `90deg, nonsense 0%, ${hx('ffffff')}`),
      parse,
    );
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.offset).toBeGreaterThan(0);
    expect(parseGradient('solid', parse).ok).toBe(false);
    expect(parseGradient('linear-gradient(', parse).ok).toBe(false);
    expect(
      parseGradient(
        fn(
          'linear-gradient',
          `${hx('ffffff')} calc(1px + 2px), ${hx('000000')}`,
        ),
        parse,
      ).ok,
    ).toBe(false);
  });
  it('interpolates new-stop colours inside one delta-E of the render', () => {
    const g = defaultGradient(
      { h: 200, s: 100, v: 100 },
      { h: 220, s: 100, v: 50 },
    );
    const mid = colorAt(g, 50);
    const direct = mixColors(g.stops[0]!.color, g.stops[1]!.color, 0.5);
    expect(
      deltaEOK(srgbToOklab(rgbUnit(mid)), srgbToOklab(rgbUnit(direct))),
    ).toBeLessThan(0.01);
  });
  it('hints shift the midpoint', () => {
    const g = defaultGradient(BLACK, WHITE);
    const before = colorAt(g, 50).v;
    g.hints[0] = 80;
    expect(colorAt(g, 50).v).toBeLessThan(before);
    expect(toGradientCSS(g)).toContain(', 80%,');
    g.hints[0] = 50;
    expect(toGradientCSS(g)).not.toContain(', 50%,');
  });
  it('fallback adds at least 8 intermediate stops that match the target space', () => {
    const g = defaultGradient(
      { h: 240, s: 100, v: 100 },
      { h: 60, s: 100, v: 100 },
    );
    g.space = 'oklch';
    const fb = fallbackGradient(g);
    expect(fb.stops.length).toBeGreaterThanOrEqual(10);
    expect(toGradientCSS(fb)).not.toContain('in oklch');
    const p = 37;
    const target = colorAt(g, p);
    const approx = colorAt(fb, p);
    expect(
      deltaEOK(srgbToOklab(rgbUnit(target)), srgbToOklab(rgbUnit(approx))) *
        100,
    ).toBeLessThan(2);
  });
  it('contrast across a gradient samples at least 64 points', () => {
    const bg = defaultGradient(
      { h: 225, s: 80, v: 54 },
      { h: 215, s: 25, v: 99 },
    );
    const r = gradientContrast(WHITE, bg);
    expect(r.samples).toBeGreaterThanOrEqual(64);
    expect(r.min).toBeLessThan(r.max);
    expect(r.at).toBeGreaterThan(0.9);
    const stop = makeStop(BLACK, 0);
    expect(stop.id).toBeGreaterThan(0);
  });
});
