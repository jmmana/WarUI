import { describe, expect, it } from 'vitest';
import { gridTextEditorRows, previewGridLongText } from './long-text-column.js';

describe('long text column', () => {
  it('previews first line and flags truncation', () => {
    expect(previewGridLongText('short')).toMatchObject({
      preview: 'short',
      truncated: false,
      lines: 1,
    });
    expect(previewGridLongText('one\ntwo')).toMatchObject({
      preview: 'one…',
      truncated: true,
      lines: 2,
    });
    expect(previewGridLongText('x'.repeat(100), 10).preview).toBe('xxxxxxxxx…');
  });
  it('bounds editor rows', () => {
    expect(gridTextEditorRows('a')).toBe(3);
    expect(gridTextEditorRows('a\n'.repeat(30))).toBe(12);
  });
});
