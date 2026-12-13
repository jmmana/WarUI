import { describe, expect, it } from 'vitest';
import { buildGridVisualManifest } from './visual-scenario-manifest.js';

describe('visual manifest', () => {
  it('expands themes and judges diffs', () => {
    const m = buildGridVisualManifest(['basic', 'pinned']);
    expect(m.scenarios).toHaveLength(4);
    expect(m.passes(0.0005)).toBe(true);
    expect(m.passes(0.01)).toBe(false);
    expect(m.stabilisationCss).toContain('animation:none');
  });
});
