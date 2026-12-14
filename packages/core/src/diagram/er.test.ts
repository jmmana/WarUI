import { describe, expect, it } from 'vitest';
import {
  createErDiagram,
  applyErRelationship,
  createErRelationship,
  createErTableNode,
  erColumnsOf,
  exportErSql,
  layoutErTables,
  validateErRelationship,
} from './er.js';

const users = createErTableNode({
  id: 'users',
  name: 'users',
  x: 0,
  y: 0,
  columns: [
    { id: 'id', name: 'id', type: 'INTEGER', pk: true },
    { id: 'email', name: 'email', type: 'VARCHAR(255)', unique: true },
  ],
});
const orders = createErTableNode({
  id: 'orders',
  name: 'orders',
  x: 400,
  y: 0,
  columns: [
    { id: 'id', name: 'id', type: 'INTEGER', pk: true },
    { id: 'user_id', name: 'user_id', type: 'INTEGER', fk: true },
  ],
});
const rel = createErRelationship(
  'r1',
  { nodeId: 'users', portId: 'id:r' },
  { nodeId: 'orders', portId: 'user_id:l' },
);

describe('ER model', () => {
  it('creates two ports per column and sizes the table', () => {
    expect(users.ports).toHaveLength(4);
    expect(erColumnsOf(users)).toHaveLength(2);
    expect(users.height).toBeGreaterThan(60);
  });
  it('rejects duplicates and self references', () => {
    expect(validateErRelationship([rel], rel.source, rel.target)).toMatch(
      /already/,
    );
    expect(validateErRelationship([rel], rel.target, rel.source)).toMatch(
      /already/,
    );
    expect(
      validateErRelationship(
        [],
        { nodeId: 'a', portId: 'x:r' },
        { nodeId: 'a', portId: 'y:l' },
      ),
    ).toMatch(/itself/);
    expect(
      validateErRelationship(
        [],
        { nodeId: 'a', portId: 'x:r' },
        { nodeId: 'a', portId: 'y:l' },
        { allowSelfReference: true },
      ),
    ).toBeUndefined();
  });
  it('maps cardinalities to decorators and non-identifying to dashes', () => {
    expect(rel.sourceDecorator).toMatchObject({ shape: 'er-one' });
    expect(rel.targetDecorator).toMatchObject({ shape: 'crows-foot' });
    const changed = applyErRelationship(rel, {
      targetCard: 'zero-many',
      identifying: false,
      label: 'places',
    });
    expect(changed.targetDecorator).toMatchObject({ shape: 'er-zero-many' });
    expect(changed.style?.dash).toBe('dashed');
    expect(changed.labels?.[0]?.text).toBe('places');
  });
  it('lays tables out in layers', () => {
    const pos = layoutErTables([users, orders], [rel]);
    expect(pos.get('orders')!.x).toBeGreaterThan(pos.get('users')!.x);
  });
  it('exports DDL with the foreign key on the many side', () => {
    const sql = exportErSql([users, orders], [rel]);
    expect(sql).toContain('CREATE TABLE users');
    expect(sql).toContain('FOREIGN KEY (user_id) REFERENCES users (id)');
    expect(sql).toContain('PRIMARY KEY (id)');
  });
});


it('createErDiagram builds tables, row ports and crow-foot relationships', () => {
  const r = createErDiagram({
    diagramType: 'er',
    entities: [
      { id: 'users', attributes: [{ name: 'id', type: 'INTEGER', key: 'pk' }] },
      { id: 'orders', attributes: [{ name: 'id', key: 'pk' }, { name: 'user_id', key: 'fk' }] },
    ],
    relationships: [
      { from: { entity: 'users', attribute: 'id' }, to: { entity: 'orders', attribute: 'user_id' }, cardinality: { from: 'one', to: 'zero-many' } },
      { from: { entity: 'nope' }, to: { entity: 'orders' } },
    ],
  });
  expect(r.nodes.map((n) => n.id)).toEqual(['users', 'orders']);
  expect(r.nodes[1]!.x).toBeGreaterThan(r.nodes[0]!.x);
  expect(r.connectors).toHaveLength(1);
  expect(r.connectors[0]!.target.portId).toMatch(/^user_id_1:l$/);
  expect(r.connectors[0]!.targetDecorator).toMatchObject({ shape: 'er-zero-many' });
  expect(r.warnings).toHaveLength(1);
  const rows = createErDiagram({ entities: [{ id: 'a', attributes: [{ name: 'x' }] }, { id: 'b', attributes: [{ name: 'y' }] }], relationships: [{ from: { entity: 'a', attribute: 'x' }, to: { entity: 'b', attribute: 'y' } }], attachToRow: false });
  expect(rows.connectors[0]!.source.portId).toBeUndefined();
});
