import { describe, expect, it } from 'vitest';
import { generateGridFromDesign } from './grid-designer-codegen.js';

describe('designer codegen', () => {
  const d = { title: 'Orders', columns: [{ id: 'a', header: 'A' }] };
  it('generates per framework', () => {
    expect(generateGridFromDesign(d, 'react')).toContain(
      '<WarGrid label="Orders"',
    );
    expect(generateGridFromDesign(d, 'vanilla')).toContain(
      "createElement('war-grid')",
    );
  });
});
