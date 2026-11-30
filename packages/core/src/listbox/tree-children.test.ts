import { describe, expect, it } from 'vitest';
import { TreeModel, type TreeDataError } from './index.js';

interface Dir {
  name: string;
  subfolders?: Dir[];
  files?: Dir[];
  other?: unknown;
}

const build = (): Dir[] => [
  {
    name: 'A',
    subfolders: [{ name: 'a1', files: [{ name: 'f' }] }],
    files: [{ name: 'x' }],
  },
  { name: 'B', files: [{ name: 'y' }] },
];

const names = (rows: { node: { label: string } }[]) =>
  rows.map((r) => r.node.label);

describe('TreeModel children accessor (TREE-A01-F04)', () => {
  it('reads children from a field path', () => {
    const t = new TreeModel<Dir>(build(), {
      children: 'subfolders',
      label: 'name',
    });
    t.expandAll();
    expect(names(t.rows())).toEqual(['A', 'a1', 'B']);
  });

  it('reads children from a function combining two arrays', () => {
    const t = new TreeModel<Dir>(build(), {
      children: (d) => [...(d.subfolders ?? []), ...(d.files ?? [])],
      label: 'name',
    });
    t.expandAll();
    expect(names(t.rows())).toEqual(['A', 'a1', 'f', 'x', 'B', 'y']);
  });

  it('treats null and undefined as no children without an error', () => {
    const errors: TreeDataError[] = [];
    const t = new TreeModel<Dir>([{ name: 'n', other: null }], {
      children: 'other',
      label: 'name',
      onDataError: (e) => errors.push(e),
    });
    expect(t.rows()[0]?.hasChildren).toBe(false);
    expect(errors).toEqual([]);
  });

  it('reports INVALID_CHILDREN for a non-list value and treats the node as a leaf', () => {
    const errors: TreeDataError[] = [];
    const t = new TreeModel<Dir>(
      [{ name: 'bad', other: 42 }, { name: 'str', other: 'abc' }],
      {
        children: 'other',
        label: 'name',
        onDataError: (e) => errors.push(e),
      },
    );
    expect(errors.map((e) => [e.code, e.id])).toEqual([
      ['INVALID_CHILDREN', '0'],
      ['INVALID_CHILDREN', '1'],
    ]);
    expect(t.rows().every((r) => !r.hasChildren)).toBe(true);
  });

  it('reports INVALID_CHILDREN when a function returns a non-list', () => {
    const errors: TreeDataError[] = [];
    new TreeModel<Dir>(build(), {
      children: (() => 'nope') as never,
      label: 'name',
      onDataError: (e) => errors.push(e),
    });
    expect(errors[0]?.code).toBe('INVALID_CHILDREN');
  });

  it('accepts an iterable that is not an array and converts it', () => {
    const t = new TreeModel<Dir>(
      [{ name: 'root', other: new Set([{ name: 'one' }, { name: 'two' }]) }],
      { children: (d) => d.other as Set<Dir>, label: 'name' },
    );
    t.expandAll();
    expect(names(t.rows())).toEqual(['root', 'one', 'two']);
  });

  it('keeps node ids when the function builds a fresh array every call', () => {
    const t = new TreeModel<Dir>(build(), {
      children: (d) => [...(d.files ?? [])],
      label: 'name',
    });
    const first = t.find('0/0')?.label;
    t.setItems(build());
    expect(t.find('0/0')?.label).toBe(first);
    expect(t.find('0/0')?.id).toBe('0/0');
  });

  it('accepts a function that returns the same array instance it received', () => {
    const shared = [{ name: 'c' }];
    const t = new TreeModel<Dir>([{ name: 'p', files: shared }], {
      children: (d) => d.files,
      label: 'name',
    });
    t.expandAll();
    expect(names(t.rows())).toEqual(['p', 'c']);
  });

  it('reconciles on update: keeps expansion per item and does not collapse', () => {
    const t = new TreeModel<Dir>(build(), {
      children: 'subfolders',
      label: 'name',
    });
    t.expand('0');
    t.expand('0/0');
    expect(names(t.rows())).toEqual(['A', 'a1', 'B']);
    let notified = 0;
    t.onChange(() => notified++);
    t.update({
      children: (d) => [...(d.files ?? []), ...(d.subfolders ?? [])],
    });
    // Siblings are reordered; a1 moved from 0/0 to 0/1 and stays expanded.
    expect(names(t.rows())).toEqual(['A', 'x', 'a1', 'f', 'B']);
    expect(t.isExpanded('0/1')).toBe(true);
    expect(notified).toBe(1);
  });

  it('turns folders that only held files into leaves when files are dropped', () => {
    const t = new TreeModel<Dir>(build(), {
      children: (d) => [...(d.subfolders ?? []), ...(d.files ?? [])],
      label: 'name',
    });
    expect(t.rows().find((r) => r.node.label === 'B')?.hasChildren).toBe(true);
    t.update({ children: (d) => d.subfolders });
    expect(t.rows().find((r) => r.node.label === 'B')?.hasChildren).toBe(
      false,
    );
  });

  it('guards against a circular reference produced through the accessor', () => {
    const errors: TreeDataError[] = [];
    const a: { name: string; kids: unknown[] } = { name: 'a', kids: [] };
    a.kids.push(a);
    const t = new TreeModel<typeof a>([a], {
      children: (n) => n.kids as (typeof a)[],
      label: 'name',
      onDataError: (e) => errors.push(e),
    });
    t.expandAll();
    expect(errors.map((e) => [e.code, e.id])).toEqual([
      ['CIRCULAR_REFERENCE', '0/0'],
    ]);
    expect(names(t.rows())).toEqual(['a', 'a']);
    expect(t.rows()[1]?.hasChildren).toBe(false);
  });
});