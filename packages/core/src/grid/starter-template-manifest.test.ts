import { describe, expect, it } from 'vitest';
import { resolveGridStarterTemplate } from './starter-template-manifest.js';

describe('starter templates', () => {
  it('honours typescript and tests flags', () => {
    const t = resolveGridStarterTemplate({
      framework: 'react',
      withTests: true,
    });
    expect(Object.keys(t.files)).toContain('src/App.test.ts');
    expect(
      Object.keys(
        resolveGridStarterTemplate({ framework: 'vue', typescript: false })
          .files,
      ),
    ).toContain('src/App.js');
  });
  it('rejects unknown frameworks', () => {
    expect(() => resolveGridStarterTemplate({ framework: 'x' })).toThrow();
  });
});
