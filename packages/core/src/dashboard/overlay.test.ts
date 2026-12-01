import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OVERLAY_COLOR,
  forcedColorsCss,
  resolveGridOverlay,
} from './overlay.js';
import { resolveColumnTracks, spanWidth } from './tracks.js';

const widths = [100, 100, 100];

describe('resolveGridOverlay', () => {
  it('returns null unless showGrid is true', () => {
    expect(resolveGridOverlay({ columnWidths: widths, rowHeight: 40 })).toBe(
      null,
    );
    expect(
      resolveGridOverlay({
        showGrid: false,
        columnWidths: widths,
        rowHeight: 40,
      }),
    ).toBe(null);
  });

  it('is aria-hidden and excluded from pointer hit testing', () => {
    const overlay = resolveGridOverlay({
      showGrid: true,
      columnWidths: widths,
      rowHeight: 40,
    });
    expect(overlay?.attributes).toEqual({ 'aria-hidden': 'true' });
    expect(overlay?.style['pointer-events']).toBe('none');
    expect(overlay?.style['z-index']).toBe('0');
  });

  it('aligns track edges with item edges within 0.5px at every width', () => {
    for (const width of [320, 777, 1024, 1333.5]) {
      const resolved = resolveColumnTracks(
        Array.from({ length: 12 }, () => '1fr'),
        { width, gap: 16, padding: 8 },
      );
      const overlay = resolveGridOverlay({
        showGrid: true,
        columnWidths: resolved.widths,
        gap: 16,
        padding: 8,
        rowHeight: 40,
      });
      expect(overlay).not.toBeNull();
      const edges = overlay?.trackEdges ?? [];
      for (let x = 0; x < 12; x += 1) {
        for (const span of [1, 3]) {
          if (x + span > 12) continue;
          const itemStart = resolved.offsets[x] ?? 0;
          const itemEnd = itemStart + spanWidth(resolved, x, span);
          expect(
            Math.abs((edges[x]?.start ?? 0) - itemStart),
          ).toBeLessThanOrEqual(0.5);
          expect(
            Math.abs((edges[x + span - 1]?.end ?? 0) - itemEnd),
          ).toBeLessThanOrEqual(0.5);
        }
      }
      expect(Math.abs((overlay?.width ?? 0) - width)).toBeLessThan(1);
    }
  });

  it('draws 48+ columns with a single gradient and no DOM nodes', () => {
    const many = Array.from({ length: 64 }, () => 10);
    const overlay = resolveGridOverlay({
      showGrid: true,
      gridOverlay: { showRowLines: false },
      columnWidths: many,
      gap: 2,
      rowHeight: 20,
    });
    const image = overlay?.style['background-image'] ?? '';
    expect(image.match(/gradient\(/g)).toHaveLength(1);
    expect(overlay).not.toHaveProperty('children');
    expect(overlay?.trackEdges).toHaveLength(64);
  });

  it('adds a row-line layer unless disabled', () => {
    const on = resolveGridOverlay({
      showGrid: true,
      columnWidths: widths,
      rowHeight: 40,
    });
    const off = resolveGridOverlay({
      showGrid: true,
      gridOverlay: { showRowLines: false },
      columnWidths: widths,
      rowHeight: 40,
    });
    expect(on?.style['background-image']?.match(/gradient\(/g)).toHaveLength(2);
    expect(off?.style['background-image']?.match(/gradient\(/g)).toHaveLength(
      1,
    );
  });

  it('extends to the content height plus one empty row', () => {
    const overlay = resolveGridOverlay({
      showGrid: true,
      columnWidths: widths,
      gap: 16,
      padding: 8,
      rowHeight: 40,
      contentHeight: 3 * 40 + 2 * 16,
    });
    expect(overlay?.rows).toBe(3);
    expect(overlay?.height).toBe(4 * 40 + 3 * 16 + 16);
  });

  it('draws one empty row for a zero-height grid', () => {
    const overlay = resolveGridOverlay({
      showGrid: true,
      columnWidths: widths,
      gap: 16,
      rowHeight: 40,
      contentHeight: 0,
    });
    expect(overlay?.rows).toBe(0);
    expect(overlay?.height).toBe(40);
  });

  it('uses the configured colour and rejects unsafe values', () => {
    const custom = resolveGridOverlay({
      showGrid: true,
      gridOverlay: { color: '#ff0000' },
      columnWidths: widths,
      rowHeight: 40,
    });
    expect(custom?.style['background-image']).toContain('#ff0000');
    const fallback = resolveGridOverlay({
      showGrid: true,
      columnWidths: widths,
      rowHeight: 40,
    });
    expect(fallback?.style['background-image']).toContain(
      DEFAULT_OVERLAY_COLOR,
    );
    expect(() =>
      resolveGridOverlay({
        showGrid: true,
        gridOverlay: { color: 'red; background: url(x)' },
        columnWidths: widths,
        rowHeight: 40,
      }),
    ).toThrow(RangeError);
  });

  it('validates geometry', () => {
    const base = { showGrid: true, columnWidths: widths, rowHeight: 40 };
    expect(() => resolveGridOverlay({ ...base, columnWidths: [] })).toThrow(
      RangeError,
    );
    expect(() => resolveGridOverlay({ ...base, rowHeight: 0 })).toThrow(
      RangeError,
    );
    expect(() => resolveGridOverlay({ ...base, gap: -1 })).toThrow(RangeError);
    expect(() => resolveGridOverlay({ ...base, columnWidths: [-1] })).toThrow(
      RangeError,
    );
  });

  it('is pure: it does not mutate its input and repeats its output', () => {
    const frozen = Object.freeze([120, 80, 120]);
    const options = {
      showGrid: true,
      columnWidths: frozen,
      gap: 8,
      rowHeight: 30,
    };
    expect(resolveGridOverlay(options)).toEqual(resolveGridOverlay(options));
    expect(frozen).toEqual([120, 80, 120]);
  });
});

describe('forcedColorsCss', () => {
  it('hides the overlay under forced-colors by default', () => {
    const overlay = resolveGridOverlay({
      showGrid: true,
      columnWidths: widths,
      rowHeight: 40,
    });
    expect(overlay?.forcedColors).toBe('hidden');
    expect(forcedColorsCss('[data-overlay]', overlay!)).toContain(
      'forced-colors: active',
    );
  });

  it('keeps it visible when explicitly enabled', () => {
    const overlay = resolveGridOverlay({
      showGrid: true,
      gridOverlay: { showInForcedColors: true },
      columnWidths: widths,
      rowHeight: 40,
    });
    expect(overlay?.forcedColors).toBe('visible');
    expect(forcedColorsCss('[data-overlay]', overlay!)).toBe('');
  });
});