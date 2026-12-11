import { afterEach, describe, expect, it } from 'vitest';
import { cutText, graphemes, wrapLabel } from './bar-chart-axis.js';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('international label text', () => {
  it('never splits a grapheme cluster when cutting', () => {
    const family = '👨‍👩‍👧';
    expect(graphemes(`ab${family}cd`)).toHaveLength(5);
    expect(cutText(`ab${family}cd`, 4)).toBe(`ab${family}…`);
    const combined = 'éééé';
    expect(cutText(combined, 3)).toBe('éé…');
  });
  it('wraps Thai only at word boundaries', () => {
    const lines = wrapLabel('สวัสดีครับขอบคุณมากครับ', 8, 4);
    expect(lines.length).toBeGreaterThan(1);
    const words = new Set(
      [
        ...new Intl.Segmenter('th', { granularity: 'word' }).segment(
          'สวัสดีครับขอบคุณมากครับ',
        ),
      ].map((s) => s.segment),
    );
    for (const line of lines)
      for (const word of [
        ...new Intl.Segmenter('th', { granularity: 'word' }).segment(line),
      ].map((s) => s.segment))
        expect(words.has(word)).toBe(true);
  });
  it('keeps Latin wrapping as before', () => {
    expect(wrapLabel('North America\nregion', 8)).toEqual([
      'North',
      'America',
      'region',
    ]);
  });
  it('labels.maxLines limits wrapped lines and truncated labels keep the full text in name and tooltip', async () => {
    const full =
      'Una categoría con un nombre larguísimo para forzar el recorte';
    const chart = await mount({
      data: [{ month: full, sales: 5 }],
      categoryAxis: { labels: { overflow: 'wrap', maxLines: 2, maxWidth: 70 } },
      width: 200,
    });
    const tick = all(chart, '.category-tick')[0]!;
    expect(tick.querySelectorAll('tspan').length).toBeLessThanOrEqual(2);
    expect(tick.getAttribute('aria-label')).toBe(full);
    expect(tick.querySelector('title')!.textContent).toBe(full);
  });
});
