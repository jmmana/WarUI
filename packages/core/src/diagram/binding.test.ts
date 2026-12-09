import { describe, expect, it } from 'vitest';
import { bindDiagramData, reconcileDiagramData } from './binding.js';

describe('bindDiagramData', () => {
  it('renders one node per record and one connector per resolvable edge', () => {
    const r = bindDiagramData({
      nodes: [{ id: 'a', text: 'A' }, { id: 'b' }, { id: 'a', text: 'dup' }],
      edges: [
        { from: 'a', to: 'b' },
        { from: 'a', to: 'missing' },
        { from: 'b', to: 'b' },
      ],
    });
    expect(r.nodes.map((n) => n.id)).toEqual(['a', 'b']);
    expect(r.nodes[1]!.data?.label).toBe('b');
    expect(r.connectors).toHaveLength(2);
    expect(r.warnings.length).toBe(2);
  });
  it('maps node fields incl. dot paths and numeric keys', () => {
    const r = bindDiagramData({
      nodes: [{ empNo: 7, profile: { name: 'Ana' }, role: 'rect', imp: '200' }],
      nodeFields: { key: 'empNo', text: 'profile.name', shape: 'role', width: 'imp' },
    });
    expect(r.nodes[0]).toMatchObject({ id: '7', shape: 'rect', width: 200 });
    expect(r.nodes[0]!.data?.label).toBe('Ana');
  });
  it('warns once per missing mapped field and falls back', () => {
    const r = bindDiagramData({
      nodes: [{ id: 'a' }, { id: 'b' }],
      nodeFields: { text: 'nope' },
    });
    expect(r.warnings.filter((w) => w.includes('nope'))).toHaveLength(1);
    expect(r.nodes[0]!.data?.label).toBe('a');
  });
  it('maps edge fields, generates stable keys and coerces endpoints', () => {
    const r = bindDiagramData({
      nodes: [{ id: 1 }, { id: 'b' }],
      edges: [
        { a_end: '1', z_end: 'b', bw: 10 },
        { a_end: 1, z_end: 'b', bw: 20 },
      ],
      edgeFields: { from: 'a_end', to: 'z_end', text: 'bw' },
    });
    expect(r.connectors.map((c) => c.id)).toEqual(['1->b#1', '1->b#2']);
    expect(r.connectors[0]!.labels?.[0]?.text).toBe('10');
  });
  it('handles an empty array', () => {
    expect(bindDiagramData({ nodes: [] })).toMatchObject({ nodes: [], connectors: [] });
  });
});

describe('reconcileDiagramData', () => {
  const a = bindDiagramData({ nodes: [{ id: 'a', x: 5, y: 6 }, { id: 'b', x: 1, y: 1 }] });
  const b = bindDiagramData({ nodes: [{ id: 'a', x: 99, y: 99, text: 'new' }, { id: 'c', x: 2, y: 2 }] });
  it('keeps positions by key', () => {
    const r = reconcileDiagramData(a, b);
    expect(r.added).toEqual(['c']);
    expect(r.removed).toEqual(['b']);
    expect(r.updated).toEqual(['a']);
    expect(r.nodes.find((n) => n.id === 'a')).toMatchObject({ x: 5, y: 6 });
  });
  it('replace takes everything', () => {
    const r = reconcileDiagramData(a, b, { mode: 'replace' });
    expect(r.nodes.find((n) => n.id === 'a')).toMatchObject({ x: 99 });
  });
});
