import { describe, expect, it } from 'vitest';
import {
  closeDocument,
  DockLayoutError,
  getDocuments,
  getPanes,
  openDocument,
  type DockNode,
} from './document-area.js';

function layout(): DockNode {
  return {
    type: 'split',
    orientation: 'horizontal',
    children: [
      {
        type: 'tabs',
        id: 'left',
        panes: [{ id: 'explorer', kind: 'tool', title: 'Explorer' }],
        activePaneId: 'explorer',
      },
      {
        type: 'documentArea',
        id: 'center',
        custom: { keep: true },
        panes: [
          { id: 'a', kind: 'document', title: 'A' },
          { id: 'b', kind: 'document', title: 'B' },
          { id: 'c', kind: 'document', title: 'C' },
        ],
        activePaneId: 'b',
      },
    ],
  };
}

function area(root: DockNode): DockNode {
  const found = root.children?.find((n) => n.type === 'documentArea');
  if (!found) throw new Error('missing area');
  return found;
}

describe('getDocuments / getPanes', () => {
  it('returns only documents in document order', () => {
    expect(getDocuments(layout()).map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });

  it('filters tool panes separately', () => {
    expect(getPanes(layout(), 'tool').map((p) => p.id)).toEqual(['explorer']);
    expect(getPanes(layout())).toHaveLength(4);
  });

  it('round-trips through JSON', () => {
    const docs = getDocuments(layout());
    expect(JSON.parse(JSON.stringify(docs))).toEqual(docs);
  });

  it('works on trees nested 25 levels deep', () => {
    let root: DockNode = layout();
    for (let i = 0; i < 25; i++) root = { type: 'split', children: [root] };
    expect(getDocuments(root)).toHaveLength(3);
    expect(getDocuments(openDocument(root, { id: 'd' }))).toHaveLength(4);
  });
});

describe('openDocument', () => {
  it('appends and activates a new document without mutating the input', () => {
    const root = layout();
    const snapshot = JSON.stringify(root);
    const next = openDocument(root, { id: 'd', title: 'D', language: 'ts' });
    expect(JSON.stringify(root)).toBe(snapshot);
    expect(area(next).panes?.map((p) => p.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(area(next).activePaneId).toBe('d');
    expect(area(next).panes?.[3]).toEqual({
      id: 'd',
      title: 'D',
      language: 'ts',
      kind: 'document',
    });
  });

  it('forces kind to document and defaults the title to the id', () => {
    const next = openDocument(layout(), { id: 'd', kind: 'tool' });
    expect(area(next).panes?.[3]).toMatchObject({ kind: 'document', title: 'd' });
  });

  it('preserves unknown node properties', () => {
    expect(area(openDocument(layout(), { id: 'd' })).custom).toEqual({ keep: true });
  });

  it('activates an already open document instead of duplicating it', () => {
    const next = openDocument(layout(), { id: 'a' });
    expect(area(next).panes).toHaveLength(3);
    expect(area(next).activePaneId).toBe('a');
  });

  it('targets a document area by id', () => {
    const root: DockNode = {
      type: 'split',
      children: [
        { type: 'documentArea', id: 'one', panes: [], activePaneId: null },
        { type: 'documentArea', id: 'two', panes: [], activePaneId: null },
      ],
    };
    const next = openDocument(root, { id: 'x', areaId: 'two' });
    expect(next.children?.[0]?.panes).toHaveLength(0);
    expect(next.children?.[1]?.panes?.[0]?.id).toBe('x');
  });

  it('throws when the id belongs to a tool pane', () => {
    expect(() => openDocument(layout(), { id: 'explorer' })).toThrow(
      DockLayoutError,
    );
  });

  it('throws when there is no matching document area', () => {
    const noArea: DockNode = { type: 'tabs', panes: [] };
    expect(() => openDocument(noArea, { id: 'x' })).toThrow(DockLayoutError);
    expect(() => openDocument(layout(), { id: 'x', areaId: 'nope' })).toThrow(
      DockLayoutError,
    );
  });
});

describe('closeDocument', () => {
  it('activates the next document when the active one closes', () => {
    const next = closeDocument(layout(), 'b');
    expect(area(next).panes?.map((p) => p.id)).toEqual(['a', 'c']);
    expect(area(next).activePaneId).toBe('c');
  });

  it('activates the previous document when the last one closes', () => {
    const root = openDocument(layout(), { id: 'd' });
    const next = closeDocument(root, 'd');
    expect(area(next).activePaneId).toBe('c');
  });

  it('keeps the active document when another one closes', () => {
    expect(area(closeDocument(layout(), 'a')).activePaneId).toBe('b');
  });

  it('sets activePaneId to null when the area becomes empty', () => {
    let root = layout();
    for (const id of ['a', 'b', 'c']) root = closeDocument(root, id);
    expect(area(root).panes).toEqual([]);
    expect(area(root).activePaneId).toBeNull();
  });

  it('never closes tool panes and ignores unknown ids', () => {
    const root = layout();
    expect(closeDocument(root, 'explorer')).toBe(root);
    expect(closeDocument(root, 'missing')).toBe(root);
  });

  it('does not mutate the input', () => {
    const root = layout();
    const snapshot = JSON.stringify(root);
    closeDocument(root, 'b');
    expect(JSON.stringify(root)).toBe(snapshot);
  });
});