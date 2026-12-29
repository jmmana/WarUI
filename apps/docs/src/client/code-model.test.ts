import { describe, expect, it } from 'vitest';
import { joinFiles, pickFramework } from './code-model.js';

describe('code viewer rules', () => {
  it('takes the query, then the stored framework, then the first', () => {
    const offered = ['html', 'react', 'vue'];
    expect(pickFramework('vue', 'react', offered)).toBe('vue');
    expect(pickFramework(null, 'react', offered)).toBe('react');
    expect(pickFramework('cobol', 'blazor', offered)).toBe('html');
    expect(pickFramework(null, null, [])).toBeUndefined();
  });

  it('puts the name of each file over its code', () => {
    expect(
      joinFiles([
        { name: 'a.ts', code: 'x' },
        { name: 'b.css', code: 'y\n' },
      ]),
    ).toBe('// file: a.ts\nx\n\n// file: b.css\ny\n');
  });
});
