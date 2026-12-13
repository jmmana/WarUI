import { describe, expect, it } from 'vitest';
import {
  gridGroupAnnouncement,
  gridGroupKeyboardMap,
  gridGroupRowAria,
} from './grouped-treegrid-a11y.js';

describe('treegrid a11y', () => {
  it('exposes level, expanded, setsize, posinset', () => {
    const a = gridGroupRowAria({
      key: 'x',
      level: 2,
      expanded: true,
      setSize: 4,
      posInSet: 3,
    });
    expect(a['aria-level']).toBe('2');
    expect(a['aria-expanded']).toBe('true');
    expect(a['aria-setsize']).toBe('4');
    expect(a['aria-posinset']).toBe('3');
  });
  it('localizes announcements', () => {
    expect(gridGroupAnnouncement('Ana', true)).toBe('Group Ana expanded');
    expect(
      gridGroupAnnouncement('Ana', false, {
        messages: { collapsed: 'Grupo {key} cerrado' },
      }),
    ).toBe('Grupo Ana cerrado');
  });
  it('documents keyboard equivalents', () => {
    expect(Object.keys(gridGroupKeyboardMap).length).toBeGreaterThan(1);
  });
});
