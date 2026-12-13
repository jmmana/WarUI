import { describe, expect, it } from 'vitest';
import { createGridOverlays } from './cell-overlays.js';

describe('cell overlays', () => {
  it('adds, replaces, scopes and removes', () => {
    const o = createGridOverlays();
    o.addOverlay({
      id: 'n1',
      rowId: 'r1',
      field: 'price',
      content: 'check',
      mode: 'hover',
    });
    o.addOverlay({
      id: 'n2',
      rowId: 'r1',
      content: 'row note',
      mode: 'marker',
    });
    expect(o.getOverlays('r1', 'price')).toHaveLength(2);
    expect(o.getOverlays('r1', 'qty').map((x) => x.id)).toEqual(['n2']);
    o.addOverlay({ id: 'n2', rowId: 'r1', content: 'new', mode: 'always' });
    expect(o.getOverlays('r1', 'qty')[0]?.content).toBe('new');
    o.removeOverlay('n1');
    expect(o.getOverlays('r1', 'price')).toHaveLength(1);
  });
  it('visibility by mode and click event', () => {
    const clicks: string[] = [];
    const o = createGridOverlays((x) => clicks.push(x.id));
    o.addOverlay({ id: 'h', rowId: 'r', content: 'x', mode: 'hover' });
    const ov = o.getOverlays('r')[0]!;
    expect([o.isVisible(ov, false), o.isVisible(ov, true)]).toEqual([
      false,
      true,
    ]);
    o.click('h');
    expect(clicks).toEqual(['h']);
  });
});
