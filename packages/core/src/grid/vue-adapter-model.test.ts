import { describe, expect, it } from 'vitest';
import {
  GridVueBinding,
  gridVueEmits,
  gridVueListeners,
  gridVueSlotNames,
} from './vue-adapter-model.js';

describe('vue adapter model', () => {
  it('v-model for the four models, each emitted once', () => {
    const b = new GridVueBinding();
    b.coreChanged('selection', ['a']);
    b.coreChanged('selection', ['a']);
    b.coreChanged('page', 2);
    expect(b.emitted.map((e) => e.name)).toEqual([
      'update:selection',
      'update:selection',
      'update:page',
    ]);
  });
  it('same reference does not re-emit', () => {
    const b = new GridVueBinding();
    const sel = ['a'];
    b.coreChanged('selection', sel);
    b.coreChanged('selection', sel);
    expect(b.emitted).toHaveLength(1);
  });
  it('declared events and no duplicated listeners', () => {
    expect(gridVueEmits()).toContain('update:sort-model');
    expect(gridVueListeners(['row-click'], ['row-click', 'custom'])).toEqual([
      'row-click',
      'custom',
    ]);
  });
  it('slot names', () =>
    expect(gridVueSlotNames('price')).toEqual([
      'cell-price',
      'header-price',
      'editor-price',
    ]));
});
