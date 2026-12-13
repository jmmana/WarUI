import { describe, expect, it } from 'vitest';
import { createGridMcpScaffoldTools } from './mcp-scaffold-tools.js';

describe('mcp scaffold tools', () => {
  const t = createGridMcpScaffoldTools();
  it('scaffolds columns from data shape', () => {
    expect(
      t.scaffold_grid({
        framework: 'react',
        description: 'd',
        dataShape: { name: 'string' },
      }).columns[0],
    ).toMatchObject({ id: 'name', header: 'Name', type: 'string' });
  });
  it('plans one step per major', () => {
    expect(t.upgrade_plan({ from: 1, to: 3 }).steps).toHaveLength(2);
    expect(t.upgrade_plan({ from: 3, to: 3 }).steps).toEqual([]);
  });
});
