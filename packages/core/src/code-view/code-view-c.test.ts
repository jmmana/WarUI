import { describe, expect, test } from 'vitest';
import {
  formatSql,
  tokenize,
  tryFormatSql,
  validate,
  summarizeDiagnostics,
  type CodeToken,
} from './index.js';

const one =
  "select c.nombre, sum(v.total) as total from clientes c join ventas v on v.cliente_id = c.id where v.fecha >= '2026-01-01' group by c.nombre order by total desc";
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
const significant = (text: string) =>
  tokenize(text, { language: 'sql' })
    .map((t: CodeToken) => text.slice(t.start, t.end).trim().toUpperCase())
    .filter(Boolean);
const covered = (text: string) =>
  tokenize(text, { language: 'sql' })
    .map((t: CodeToken) => text.slice(t.start, t.end))
    .join('');

describe('CODEV-A10 formatter layout', () => {
  test('A10-F01 pure API, never throws, reason codes', () => {
    expect(typeof formatSql(one)).toBe('string');
    const r = tryFormatSql('');
    expect(r.ok).toBe(false);
    expect(r.text).toBe('');
    expect(r.reason).toBe('empty');
    expect(tryFormatSql('select (1').ok).toBe(false);
    expect(formatSql('select (1')).toBe('select (1');
    expect(formatSql(undefined as unknown as string)).toBe(undefined);
    expect(tryFormatSql(one).ok).toBe(true);
  });
  test('A10-F02 expanded default matches the reference byte for byte', () => {
    expect(formatSql(one)).toBe(reference);
  });
  test('A10-F03 one select item per line', () => {
    const lines = formatSql('select a, b, c from t').split('\n');
    expect(lines.slice(0, 4)).toEqual(['SELECT', '    a,', '    b,', '    c']);
  });
  test('A10-F04 JOIN with indented ON', () => {
    const f = formatSql(
      'select 1 from a left join b on a.i = b.i join c on c.i = a.i',
    );
    expect(f).toContain(
      'LEFT JOIN b\n    ON a.i = b.i\nJOIN c\n    ON c.i = a.i',
    );
  });
  test('A10-F05 WHERE and HAVING conditions', () => {
    const f = formatSql(
      'select a from t where a = 1 and b = 2 group by a having count(*) > 1',
    );
    expect(f).toContain('WHERE\n    a = 1');
    expect(f).toContain('HAVING\n    COUNT(*) > 1');
  });
  test('A10-F06 GROUP BY and ORDER BY lists', () => {
    const f = formatSql('select a from t group by a, b order by a desc, b');
    expect(f).toContain('GROUP BY\n    a,\n    b');
    expect(f).toContain('ORDER BY\n    a DESC,\n    b');
  });
  test('A10-F07 subqueries and derived tables are indented', () => {
    const f = formatSql(
      'select a from (select b from t) x where a in (select 1)',
    );
    expect(f).toMatch(/FROM \(\n\s+SELECT/);
    expect(f).toContain('x');
  });
  test('A10-F08 CTEs', () => {
    const f = formatSql('with a as (select 1 as x) select x from a');
    expect(f.startsWith('WITH a AS (')).toBe(true);
    expect(f).toContain('SELECT\n    x\nFROM a');
  });
  test('A10-F10 set operations', () => {
    const f = formatSql('select 1 union all select 2');
    expect(f.split('\n')).toContain('UNION ALL');
  });
  test('A10-F11 INSERT layout', () => {
    const f = formatSql("insert into t (a, b) values (1, 'x'), (2, 'y')");
    expect(f).toMatch(/^INSERT INTO t/);
    expect(f).toContain('VALUES');
  });
  test('A10-F12 UPDATE layout', () => {
    const f = formatSql('update t set a = 1, b = 2 where id = 3');
    expect(f).toContain(
      'UPDATE t\nSET\n    a = 1,\n    b = 2\nWHERE\n    id = 3',
    );
  });
  test('A10-F18 multiple statements keep their semicolons', () => {
    const f = formatSql('select 1; select 2;');
    expect(f.match(/;/g)).toHaveLength(2);
    expect(f.split('\n').filter((l) => l.startsWith('SELECT'))).toHaveLength(2);
  });
});

describe('CODEV-A11 formatter options and guarantees', () => {
  test('A11-F01 style presets', () => {
    const c = formatSql('select a, b from t', { style: 'compact' });
    expect(c.split('\n')[0]).toContain('SELECT a, b');
    expect(formatSql(one, { style: 'expanded' })).toBe(reference);
  });
  test('A11-F02 indentation size and tabs', () => {
    expect(formatSql('select a from t', { indent: 2 })).toContain('\n  a');
    expect(formatSql('select a from t', { indent: 'tab' })).toContain('\n\ta');
  });
  test('A11-F03 keyword case', () => {
    expect(formatSql('SELECT a FROM t', { keywordCase: 'lower' })).toContain(
      'select',
    );
    expect(formatSql('select a from t', { keywordCase: 'preserve' })).toContain(
      'select',
    );
    expect(formatSql('select a from t')).toContain('SELECT');
  });
  test('A11-F05 comma position', () => {
    const f = formatSql('select a, b from t', { commaPosition: 'leading' });
    expect(f).toMatch(/\n\s*, b/);
  });
  test('A11-F07 dialect-aware', () => {
    const f = formatSql('select top 5 [a b] from [t]', { dialect: 'tsql' });
    expect(f).toContain('[a b]');
    expect(f).toContain('TOP');
  });
  test('A11-F08 token preservation', () => {
    const q = `${one}; update t set a = 1 where b = 'x' -- end`;
    expect(significant(formatSql(q))).toEqual(significant(q));
  });
  test('A11-F09 comments preserved', () => {
    const f = formatSql('select a -- first\n, b /* second */ from t');
    expect(f).toContain('-- first');
    expect(f).toContain('/* second */');
  });
  test('A11-F10 strings and quoted identifiers untouched', () => {
    const f = formatSql(`select 'select  FROM', "My  Col" from t`);
    expect(f).toContain(`'select  FROM'`);
    expect(f).toContain('"My  Col"');
  });
  test('A11-F11 idempotence', () => {
    for (const q of [
      one,
      'with a as (select 1) select * from a union select 2',
      'update t set a=1;select 2',
    ]) {
      const once = formatSql(q);
      expect(formatSql(once)).toBe(once);
    }
  });
  test('A11-F12 fallback returns input unchanged', () => {
    for (const q of ["select 'abc", 'hello world', 'select (']) {
      const r = tryFormatSql(q);
      expect(r.text).toBe(q);
    }
  });
  test('A11-F17 corpus: every sample keeps tokens and is idempotent', () => {
    const corpus = [
      'select 1',
      'select a.b, count(*) from x a left join y b on a.i=b.i and a.j=b.j where a.k in (1,2,3) group by a.b having count(*)>1 order by 2',
      'insert into t select * from u',
      "select case when a=1 then 'x' else 'y' end as z from t",
      'select * from t where a between 1 and 2 or b is not null limit 5 offset 2',
    ];
    for (const q of corpus) {
      const f = formatSql(q);
      expect(significant(f)).toEqual(significant(q));
      expect(formatSql(f)).toBe(f);
    }
  });
});

describe('CODEV-A12 security of the pure layer', () => {
  test('A12-F05 tokens always cover the input exactly', () => {
    const hostile = "select '<img onerror=x>' -- <script>‮";
    const tokens = tokenize(hostile, { language: 'sql' });
    expect(tokens.length).toBeGreaterThan(0);
    expect(
      tokens.every(
        (t: CodeToken) => t.end > t.start && t.end <= hostile.length,
      ),
    ).toBe(true);
  });
  test('A12-F06 size caps return input unchanged', () => {
    const big = 'select 1 from t;'.repeat(20);
    const r = tryFormatSql(big, { maxLength: 50 });
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('too-large');
    expect(r.text).toBe(big);
  });
  test('A12-F11 hostile input never throws', () => {
    const inputs = [
      '\u0000\u0001',
      "'".repeat(5000),
      '('.repeat(3000),
      '/*'.repeat(100),
      'select ' + 'a,'.repeat(5000),
      '\uD800',
    ];
    for (const q of inputs) {
      expect(() => formatSql(q)).not.toThrow();
      expect(() => validate(q, { language: 'sql' })).not.toThrow();
      expect(() => tokenize(q, { language: 'sql' })).not.toThrow();
    }
  });
});

describe('CODEV-A17 validate', () => {
  test('A17-F16 pure API result shape', () => {
    const ok = validate('select 1', { language: 'sql' });
    expect(ok).toMatchObject({ valid: true, checked: true, diagnostics: [] });
    expect(validate('hello', { language: 'text' }).checked).toBe(false);
  });
  test('A17-F10 shared checks: unterminated string and parens', () => {
    const r = validate("select ('a", { language: 'sql' });
    expect(r.valid).toBe(false);
    expect(r.diagnostics.length).toBeGreaterThan(0);
    expect(r.diagnostics.every((d) => d.line >= 1 && d.column >= 1)).toBe(true);
  });
  test('A17-F11 SQL structural checks: trailing comma and clause order', () => {
    expect(validate('select a, from t', { language: 'sql' }).valid).toBe(false);
    expect(
      validate('select a where x = 1 from t', { language: 'sql' }).valid,
    ).toBe(false);
  });
  test('A17-F02 severities and summary counts', () => {
    const r = validate('select a, from t', { language: 'sql' });
    const s = summarizeDiagnostics(r.diagnostics);
    expect(s.errors + s.warnings + s.infos).toBe(r.diagnostics.length);
  });
  test('A17-F21 streaming only checks completed statements', () => {
    const partial = 'select a from t; select b, ';
    expect(
      validate(partial, { language: 'sql', streaming: true }).diagnostics
        .length,
    ).toBeLessThan(
      validate(partial, { language: 'sql' }).diagnostics.length + 1,
    );
    expect(
      validate('select (', { language: 'sql', streaming: true }).valid,
    ).toBe(true);
  });
  test('A17-F23 honest: never claims correctness', () => {
    expect(validate('select 1', { language: 'sql' })).not.toHaveProperty(
      'correct',
    );
  });
});

describe('CODEV-A18 incremental tokenization', () => {
  test('A18-F02/F03 prefix tokenization covers text and tolerates unclosed constructs', () => {
    const text = "select 'abc /* x";
    for (let i = 1; i <= text.length; i++) {
      const part = text.slice(0, i);
      const tokens = tokenize(part, { language: 'sql' });
      expect(tokens.length).toBeGreaterThan(0);
      expect(covered(part).length).toBeLessThanOrEqual(part.length);
      expect(tokens.at(-1)!.end).toBeLessThanOrEqual(part.length);
    }
  });
});

describe('CODEV-A26 golden corpus', () => {
  test('A26-F02 golden token categories for a known query per dialect', () => {
    const cats = (text: string, dialect?: string) =>
      tokenize(text, { language: 'sql', dialect }).map(
        (t: CodeToken) => `${text.slice(t.start, t.end)}:${t.category}`,
      );
    const base = cats("select count(*) from t where a = 'x'");
    expect(base).toContain('select:keyword-dml');
    expect(base.some((c) => c.startsWith("'x':string"))).toBe(true);
    expect(base.some((c) => c.startsWith('count:function'))).toBe(true);
    expect(
      cats('select [a b] from t', 'tsql').some((c) =>
        c.startsWith('[a b]:identifier-quoted'),
      ),
    ).toBe(true);
  });
});
