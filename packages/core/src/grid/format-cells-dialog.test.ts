import { describe, expect, it } from 'vitest';
import { createGridFormatDialog } from './format-cells-dialog.js';

describe('format dialog', () => {
  it('merges settings and notifies', () => {
    const seen: string[] = [];
    const d = createGridFormatDialog({
      onFormatChange: (s, f) => seen.push(`${s}:${JSON.stringify(f)}`),
    });
    d.apply('col:a', { bold: true });
    d.apply('col:a', { align: 'right' });
    expect(d.get('col:a')).toEqual({ bold: true, align: 'right' });
    expect(seen).toHaveLength(2);
  });
  it('honours canFormat', () => {
    expect(
      createGridFormatDialog({ canFormat: () => false }).apply('x', {
        bold: true,
      }),
    ).toBe(false);
  });
});
