import { describe, expect, it } from 'vitest';
import { validateGridFiles } from './file-chooser-editor.js';

describe('file chooser editor', () => {
  const png = { name: 'a.png', type: 'image/png', size: 100 };
  const pdf = { name: 'b.pdf', type: 'application/pdf', size: 5000 };
  it('checks type and size', () => {
    expect(
      validateGridFiles([png, pdf], {
        accept: ['image/*'],
        multiple: true,
        maxSizeBytes: 1000,
      }),
    ).toEqual({ accepted: ['a.png'], errors: ['b.pdf: type not allowed'] });
    expect(
      validateGridFiles([pdf], { accept: ['.pdf'], maxSizeBytes: 10 }).errors,
    ).toEqual(['b.pdf: larger than 10 bytes']);
  });
  it('single mode takes the first file', () => {
    const r = validateGridFiles([png, pdf]);
    expect(r.accepted).toEqual(['a.png']);
    expect(r.errors).toHaveLength(1);
  });
});
