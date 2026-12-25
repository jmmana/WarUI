import { describe, expect, test } from 'vitest';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { getBorderPlace, getKeyPlace } from './connector-ends.js';

const node: DiagramNode = { id: 'a', type: 'task', x: 100, y: 100, width: 100, height: 50 };

describe('connector ends', () => {
  test('finds the closest place on the border', () => {
    expect(getBorderPlace(node, { x: 90, y: 135 })).toEqual({ side: 'left', offset: 0.7 });
    expect(getBorderPlace(node, { x: 175, y: 300 })).toEqual({ side: 'bottom', offset: 0.75 });
  });

  test('arrows slide along the side and change side', () => {
    const place = { side: 'left', offset: 0.5 } as const;
    expect(getKeyPlace(place, 'ArrowUp', 0.05)).toEqual({ side: 'left', offset: 0.45 });
    expect(getKeyPlace(place, 'ArrowRight', 0.05)).toEqual({ side: 'right', offset: 0.5 });
    expect(getKeyPlace({ side: 'top', offset: 1 }, 'ArrowRight', 0.05)).toEqual({ side: 'top', offset: 1 });
    expect(getKeyPlace(place, 'a', 0.05)).toBeUndefined();
  });
});
