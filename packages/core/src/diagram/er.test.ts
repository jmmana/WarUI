import { describe, expect, it } from 'vitest';
import {
  createErRelationship,
  createErTableNode,
  erColumnsOf,
  erMarkerShape,
  exportErSql,
  layoutErTables,
  routeErRelationship,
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
  it('routes in every style', () => {
    for (const style of ['orthogonal', 'curved', 'straight'] as const) {
      const route = routeErRelationship(
        { x: 200, y: 10 },
        'r',
        { x: 400, y: 90 },
        'l',
        style,
      );
      expect(route.d.startsWith('M200 10')).toBe(true);
    }
    const loop = routeErRelationship(
      { x: 200, y: 10 },
      'r',
      { x: 200, y: 90 },
      'r',
    );
    expect(loop.points.length).toBeGreaterThan(3);
  });
  it('has a glyph for every cardinality', () => {
    expect(erMarkerShape('zero-many').circle).toBeDefined();
    expect(erMarkerShape('one').circle).toBeUndefined();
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
