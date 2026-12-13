import { describe, expect, it } from 'vitest';
import {
  getGridWorkspacePanels,
  restoreGridWorkspace,
  validateGridWorkspace,
  type WarGridLayoutNode,
} from './workspace-layout.js';

const layout: WarGridLayoutNode = {
  type: 'split',
  direction: 'row',
  sizes: [30, 70],
  children: [
    { type: 'panel', id: 'nav' },
    {
      type: 'tabs',
      active: 0,
      children: [
        { type: 'panel', id: 'grid' },
        { type: 'panel', id: 'chart' },
      ],
    },
  ],
};
describe('workspace layout', () => {
  it('lists panels and validates', () => {
    expect(getGridWorkspacePanels(layout)).toEqual(['nav', 'grid', 'chart']);
    expect(validateGridWorkspace(layout)).toEqual([]);
  });
  it('reports errors and restores', () => {
    expect(
      validateGridWorkspace({
        type: 'split',
        direction: 'row',
        sizes: [10, 10],
        children: [
          { type: 'panel', id: 'a' },
          { type: 'panel', id: 'a' },
        ],
      }),
    ).toEqual([
      'Duplicate panel a',
      'Duplicate panel a',
      'Split sizes must sum to 100',
    ]);
    expect(restoreGridWorkspace(JSON.stringify(layout))).toEqual(layout);
    expect(() =>
      restoreGridWorkspace('{"type":"tabs","active":3,"children":[]}'),
    ).toThrow();
  });
});
