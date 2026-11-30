import { describe, expect, it, vi } from 'vitest';
import { TreeModel, TreeSelection, type TreeSelectionConfig } from './index.js';

interface N {
  id: string;
  kids?: N[];
  off?: boolean;
}

const data: N[] = [
  {
    id: 'fruit',
    kids: [
      { id: 'apple', kids: [{ id: 'fuji' }, { id: 'gala' }] },
      { id: 'banana' },
    ],
  },
  { id: 'veg', kids: [{ id: 'carrot', off: true }, { id: 'leek' }] },
];

function make(config: Partial<TreeSelectionConfig<N, string>> = {}) {
  const tree = new TreeModel<N>(data, { children: 'kids', label: 'id' });
  const sel = new TreeSelection<N, string>(tree, {
    getValue: (n) => n.id,
    isDisabled: (n) => n.off === true,
    ...config,
  });
  return { tree, sel };
}

describe('cascade', () => {
  it('selecting a parent selects its leaves and parents show a tri-state', () => {
    const { sel } = make();
    sel.toggle('0/0/0');
    expect(sel.stateOf('0/0/0')).toBe('all');
    expect(sel.stateOf('0/0')).toBe('some');
    expect(sel.stateOf('0')).toBe('some');
    sel.toggle('0/0/1');
    expect(sel.stateOf('0/0')).toBe('all');
    expect(sel.values()).toEqual(['fuji', 'gala']);
    sel.toggle('0/0');
    expect(sel.values()).toEqual([]);
  });

  it('toggling a partial parent selects everything first', () => {
    const { sel } = make();
    sel.toggle('0/0/0');
    sel.toggle('0');
    expect(sel.values()).toEqual(['fuji', 'gala', 'banana']);
    sel.toggle('0');
    expect(sel.values()).toEqual([]);
  });

  it('skips disabled leaves and ignores disabled toggles', () => {
    const { sel } = make();
    sel.toggle('1');
    expect(sel.values()).toEqual(['leek']);
    expect(sel.stateOf('1')).toBe('all');
    expect(sel.toggle('1/0')).toBe(false);
  });

  it('supports output strategies', () => {
    const leaves = make();
    leaves.sel.toggle('0');
    expect(leaves.sel.values()).toEqual(['fuji', 'gala', 'banana']);
    const all = make({ output: 'all' });
    all.sel.toggle('0');
    expect(all.sel.values()).toEqual([
      'fruit',
      'apple',
      'fuji',
      'gala',
      'banana',
    ]);
    const highest = make({ output: 'highest' });
    highest.sel.toggle('0');
    highest.sel.toggle('1/1');
    expect(highest.sel.values()).toEqual(['fruit', 'leek']);
  });

  it('sets values from parents and reports unknown ones', () => {
    const { sel } = make();
    expect(sel.setValues(['apple', 'leek', 'nope'])).toEqual(['nope']);
    expect(sel.values()).toEqual(['fuji', 'gala', 'leek']);
  });

  it('emits on change', () => {
    const onChange = vi.fn();
    const { sel } = make({ onChange });
    sel.toggle('0/1');
    expect(onChange).toHaveBeenLastCalledWith(['banana']);
    sel.clear();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('independent', () => {
  it('selects only the toggled node', () => {
    const { sel } = make({ mode: 'independent' });
    sel.toggle('0');
    expect(sel.values()).toEqual(['fruit']);
    expect(sel.stateOf('0/0')).toBe('none');
    sel.toggle('0/0/0');
    expect(sel.values()).toEqual(['fruit', 'fuji']);
    sel.toggle('0');
    expect(sel.values()).toEqual(['fuji']);
  });
});
