import { describe, expect, it } from 'vitest';
import {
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
