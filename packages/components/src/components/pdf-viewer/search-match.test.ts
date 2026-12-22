import { describe, expect, it } from 'vitest';
import { findMatches } from './search-match.js';
import { getSafeUrl } from './pdf-viewer-url.js';
import {
  CSS_UNITS,
  getRotation,
  getScale,
  getZoomStep,
  parseZoom,
} from './pdf-viewer-zoom.js';

const run = (text: string, endsLine = false) => ({
  text,
  x: 0,
  y: 0,
  width: 1,
  height: 1,
  endsLine,
});

describe('pdf search matching', () => {
  it('finds a match across runs and line ends', () => {
    expect(findMatches([run('Hel'), run('lo', true), run('there')], 'lo th'))
      .toEqual([
        [
          { run: 1, start: 0, end: 2 },
          { run: 2, start: 0, end: 2 },
        ],
      ]);
  });

  it('ignores case and accents unless asked to match case', () => {
    expect(findMatches([run('Árbol arbol')], 'arbol')).toHaveLength(2);
    expect(
      findMatches([run('Árbol arbol')], 'arbol', { matchCase: true }),
    ).toHaveLength(1);
  });

  it('matches whole words', () => {
    const options = { wholeWord: true };
    expect(findMatches([run('cat concat cat.')], 'cat', options))
      .toHaveLength(2);
  });
});

describe('pdf viewer pure helpers', () => {
  it('allows only web and mail links', () => {
    expect(getSafeUrl('mailto:a@b.co')).toBe('mailto:a@b.co');
    for (const url of ['javascript:x', 'data:text/html,x', 'file:///x', '/a'])
      expect(getSafeUrl(url)).toBe('');
  });

  it('computes zoom and rotation', () => {
    const page = { width: 600, height: 800 };
    const box = { width: 300, height: 200 };
    const limits = { min: 25, max: 500 };
    expect(getScale(100, page, box, limits)).toBe(CSS_UNITS);
    expect(getScale('fit-width', page, box, limits)).toBe(0.5);
    expect(getScale('fit-page', page, box, limits)).toBe(0.25);
    expect(getZoomStep(100, 1)).toBe(125);
    expect(getZoomStep(100, -1)).toBe(90);
    expect(getRotation(-90)).toBe(270);
    expect(parseZoom('150')).toBe(150);
    expect(parseZoom('nope')).toBe('fit-width');
  });
});
