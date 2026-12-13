import { describe, expect, it } from 'vitest';
import { resolveGridKitchenSink } from './kitchen-sink-manifest.js';

describe('kitchen sink manifest', () => {
  it('drops conflicts and duplicates', () => {
    const r = resolveGridKitchenSink(
      ['sorting', 'tree', 'rowGrouping', 'sorting'],
      [['tree', 'rowGrouping']],
    );
    expect(r.enabled).toEqual(['sorting', 'tree']);
    expect(r.dropped).toEqual(['rowGrouping', 'sorting']);
    expect(JSON.parse(r.manifest)).toEqual({ features: ['sorting', 'tree'] });
  });
});
