import { describe, expect, test } from 'vitest';
import { formatSql, tokenize, tryFormatSql } from './index.js';

const reference = `SELECT
    c.nombre,
    SUM(v.total) AS total
FROM clientes c
JOIN ventas v
    ON v.cliente_id = c.id
WHERE
    v.fecha >= '2026-01-01'
GROUP BY
    c.nombre
ORDER BY
    total DESC`;

describe('scratch', () => {
  test('reference', () => {
    const one =
      "select c.nombre, sum(v.total) as total from clientes c join ventas v on v.cliente_id = c.id where v.fecha >= '2026-01-01' group by c.nombre order by total desc";
    expect(formatSql(one)).toBe(reference);
    expect(formatSql(reference)).toBe(reference);
    expect(tokenize('select 1', { language: 'sql' }).length).toBe(2);
  });
  test('more', () => {
    const q = `with a as (select 1 as x), b as (select x from a where x in (select 2)) select * from b left join (select id from t) z on z.id = b.x and z.k = 1 where b.x between 1 and 5 and (b.y = 2 or b.z is null) union all select 3 order by 1 limit 10; insert into t (a,b) values (1,'x'),(2,'y'); update t set a = 1, b = 2 where id = 3 -- hi`;
    const r = tryFormatSql(q);
    console.log(r.text, r.reason, r.skipped);
    expect(formatSql(r.text)).toBe(r.text);
  });
});
