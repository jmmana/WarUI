import { describe, expect, it } from 'vitest';
import { buildGridValueTree, selectGridValueBranch } from './value-tree.js';

describe('value tree', () => {
  const paths = ['EU/ES/Madrid', 'EU/ES/Sevilla', 'EU/FR/Paris', 'US/NY'];
  it('builds the hierarchy', () => {
    const t = buildGridValueTree(paths);
    expect(t.map((n) => n.label)).toEqual(['EU', 'US']);
    expect(t[0]?.children.map((n) => n.label)).toEqual(['ES', 'FR']);
  });
  it('selects a branch', () => {
    expect(selectGridValueBranch(paths, 'EU/ES')).toEqual([
      'EU/ES/Madrid',
      'EU/ES/Sevilla',
    ]);
    expect(selectGridValueBranch(paths, 'EU/E')).toEqual([]);
  });
});
