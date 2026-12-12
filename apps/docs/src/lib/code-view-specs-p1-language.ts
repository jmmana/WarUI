/** P1 specs for the lexical areas A03 to A06 and A21: token categories drawn for each dialect. */
import { splitStatements } from '../../../../packages/core/src/code-view/index.js';
import { sql, spans, type CodeViewSpec } from './code-view-specs.js';

export const languageSpecs: CodeViewSpec[] = [
  sql(
    'CODEV-A03-F08',
    'Aliases',
    'Aliases after a table name, with or without AS, and column aliases are found and linked to their references.',
    'select c.nombre as cliente, sum(v.total) as total from clientes c join ventas as v on v.cliente_id = c.id order by total',
    [
      ['select', 'keyword-dml'],
      ['c', 'qualifier'],
    ],
    'sql',
    {
      check: async (el) => {
        const { findAliases } =
          await import('../../../../packages/core/src/code-view/index.js');
        const found = findAliases(el['code']);
        const names = found.map((a) => a.alias);
        const f: string[] = [];
        for (const n of ['c', 'v', 'cliente', 'total'])
          if (!names.includes(n)) f.push(`alias ${n} not found`);
        if (!found.find((a) => a.alias === 'c')?.references.length)
          f.push('c has no references');
        if (!found.find((a) => a.alias === 'total')?.references.length)
          f.push('ORDER BY reference to total is not linked');
        return f;
      },
    },
  ),
  sql(
    'CODEV-A03-F14',
    'Punctuation',
    'Commas, semicolons, dots and parentheses are punctuation; dots in qualified names are not part of identifiers.',
    'select a.b, f(1); select 2.5',
    [
      [',', 'punctuation'],
      [';', 'punctuation'],
      ['.', 'punctuation'],
      ['(', 'punctuation'],
      ['2.5', 'number'],
    ],
  ),
  sql(
    'CODEV-A03-F16',
    'Constants: NULL, booleans and defaults',
    'NULL, TRUE, FALSE and DEFAULT are constants; quoted forms stay identifiers.',
    'select null, TRUE, false, default, "null" from t where a is not null',
    [
      ['null', 'constant'],
      ['TRUE', 'constant'],
      ['false', 'constant'],
      ['"null"', 'identifier-quoted'],
    ],
  ),
  sql(
    'CODEV-A03-F17',
    'Schema-aware identifier classification',
    'With a schema from the host, tables and columns that exist are known and the others unknown; without a schema nothing is classified.',
    'select c.nombre, c.edad from clientes c join pedidos p on p.cliente_id = c.id',
    [['clientes', 'identifier', 'table']],
    'sql',
    {
      check: async (el) => {
        const { classifyWithSchema } =
          await import('../../../../packages/core/src/code-view/index.js');
        const code: string = el['code'];
        const schema = {
          clientes: ['id', 'nombre'],
          pedidos: ['id', 'cliente_id'],
        };
        const info = classifyWithSchema(code, schema);
        const at = (word: string) =>
          info.find((i) => code.slice(i.start, i.end) === word);
        const f: string[] = [];
        if (at('clientes')?.status !== 'known')
          f.push('clientes should be known');
        if (at('nombre')?.status !== 'known') f.push('nombre should be known');
        if (at('edad')?.status !== 'unknown') f.push('edad should be unknown');
        if (
          classifyWithSchema('select a from x', {}).some(
            (i) => i.status === 'known',
          )
        )
          f.push('empty schema marks known');
        return f;
      },
    },
  ),
  sql(
    'CODEV-A04-F08',
    'Window functions and frames',
    'OVER, PARTITION BY and frame words are keywords; ranking and aggregate calls are functions.',
    'select row_number() over (partition by b order by c rows between unbounded preceding and current row) from t window w as (order by a)',
    [
      ['over', 'keyword-dml'],
      ['partition', 'keyword-dml'],
      ['unbounded', 'keyword-dml'],
      ['row_number', 'function-aggregate'],
    ],
  ),
  sql(
    'CODEV-A04-F10',
    'DDL: tables, views, indexes and constraints',
    'CREATE, constraints, types and index keywords are drawn as DDL keywords and types.',
    "create table t (id int primary key, n varchar(10) not null default 'x', constraint fk foreign key (id) references u(id)); create unique index i on t(n)",
    [
      ['create', 'keyword-ddl'],
      ['primary', 'keyword-ddl'],
      ['foreign', 'keyword-ddl'],
      ['references', 'keyword-ddl'],
      ['unique', 'keyword-ddl'],
      ['int', 'type'],
      ['varchar', 'type'],
    ],
  ),
  sql(
    'CODEV-A04-F11',
    'Transactions and access control',
    'BEGIN, COMMIT, ROLLBACK, GRANT and REVOKE are drawn as statement keywords.',
    'begin transaction; commit; rollback; grant select on t to r; revoke select on t from r',
    [
      ['begin', 'keyword-control'],
      ['commit', 'keyword-control'],
      ['rollback', 'keyword-control'],
      ['grant', 'keyword-ddl'],
    ],
  ),
  sql(
    'CODEV-A04-F15',
    'Keywords used as identifiers',
    'Non-reserved words in select lists and after dots are identifiers; quoted reserved words are quoted identifiers.',
    'select date, name, t.status, "order" from t',
    [
      ['date', 'identifier', 'column'],
      ['name', 'identifier', 'column'],
      ['"order"', 'identifier-quoted'],
    ],
  ),
  sql(
    'CODEV-A05-F08',
    'TOP, OFFSET/FETCH and the OUTPUT clause',
    'TOP, OFFSET and FETCH NEXT are keywords in T-SQL; OUTPUT is a clause keyword.',
    'select top (5) with ties * from t order by a offset 5 rows fetch next 10 rows only; delete from t output deleted.id',
    [
      ['top', 'keyword-dml'],
      ['offset', 'keyword-dml'],
      ['fetch', 'keyword-dml'],
      ['output', 'keyword-dml'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F10',
    'Table hints and query options',
    'WITH (NOLOCK) table hints and OPTION query hints are drawn as keywords.',
    'select * from t with (nolock, index(ix)) option (recompile, maxdop 1)',
    [
      ['with', 'keyword-dml'],
      ['nolock', 'keyword'],
      ['option', 'keyword-dml'],
      ['recompile', 'keyword'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F11',
    'APPLY, PIVOT and UNPIVOT',
    'CROSS APPLY, OUTER APPLY, PIVOT and UNPIVOT are keywords; bracketed names stay quoted identifiers.',
    'select * from a cross apply f(a.id) b outer apply g(a.id) c; select * from t pivot (sum(x) for y in ([a],[b])) p unpivot (v for k in (a,b)) u',
    [
      ['apply', 'keyword-dml'],
      ['pivot', 'keyword-dml'],
      ['unpivot', 'keyword-dml'],
      ['[a]', 'identifier-quoted'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F12',
    'System functions, catalog views and system procedures',
    'Built-in functions are functions, sp_ procedures are procedures and @@names are system variables.',
    "select object_id('t'), db_name(), @@version from sys.tables; exec sp_help 't'",
    [
      ['object_id', 'function', 'builtin'],
      ['sp_help', 'procedure'],
      ['@@version', 'variable', 'system'],
      ['tables', 'identifier', 'table'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F14',
    'SSMS-generated script corpus',
    'A script in the style SSMS generates (USE, SET, GO, brackets, hints) is drawn without error tokens.',
    'USE [Ventas]\nGO\nSET ANSI_NULLS ON\nGO\nCREATE TABLE [dbo].[Clientes](\n    [Id] [int] IDENTITY(1,1) NOT NULL,\n    [Nombre] [nvarchar](100) NULL,\n CONSTRAINT [PK_Clientes] PRIMARY KEY CLUSTERED ([Id] ASC)\n) ON [PRIMARY]\nGO',
    [
      ['[dbo]', 'identifier-quoted'],
      ['CREATE', 'keyword-ddl'],
      ['[Nombre]', 'identifier-quoted'],
    ],
    'tsql',
    {
      check: (el) => (spans(el, 'error').length ? ['error tokens drawn'] : []),
    },
  ),
  sql(
    'CODEV-A06-F04',
    'Escape, Unicode and bit strings',
    'E, U& and B string prefixes are part of the string token.',
    "select E'a\\nb', U&'d\\0061', B'101', X'1F' from t",
    [
      ["E'a\\nb'", 'string', 'prefixed'],
      ["B'101'", 'string', 'prefixed'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F07',
    'JSON and JSONB operators and functions',
    '-> and ->> are operators, jsonb_build_object is a built-in function and jsonb is a type.',
    "select data->'a'->>'b', jsonb_build_object('a', 1), jsonb_agg(x), data::jsonb from t",
    [
      ['->', 'operator'],
      ['->>', 'operator'],
      ['jsonb_build_object', 'function', 'builtin'],
      ['jsonb', 'type'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F08',
    'Arrays',
    'Array subscripts and slices keep their brackets as punctuation and the array type suffix stays with the type.',
    'select a[1], b[1:2], arr || 1 from t; create table u (f text[])',
    [
      ['[', 'punctuation'],
      [']', 'punctuation'],
      ['text', 'type'],
      ['||', 'operator'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F09',
    'Nested block comments',
    'PostgreSQL block comments nest: the whole outer comment is one comment token.',
    '/* outer /* inner */ still comment */ select 1',
    [
      ['/* outer /* inner */ still comment */', 'comment', 'block'],
      ['select', 'keyword-dml'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F10',
    'Quoted identifiers and case folding',
    'Double-quoted identifiers keep their case, doubled quotes are an escape and unquoted names are plain identifiers.',
    'select "Mixed Case", Foo, "a""b" from t',
    [
      ['"Mixed Case"', 'identifier-quoted'],
      ['"a""b"', 'identifier-quoted'],
      ['Foo', 'identifier', 'column'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F12',
    'PostgreSQL types',
    'serial, jsonb, uuid, timestamptz, interval and numeric are types.',
    'create table t (a serial, b bigserial, c timestamptz, d jsonb, e uuid, g numeric(10,2), h interval, j inet)',
    [
      ['serial', 'type'],
      ['jsonb', 'type'],
      ['uuid', 'type'],
      ['timestamptz', 'type'],
      ['interval', 'type'],
      ['numeric', 'type'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F14',
    'pg_dump and migration corpus',
    'A pg_dump style script (SET, COPY-free DDL, dollar quoting, casts) is drawn without error tokens.',
    "SET statement_timeout = 0;\nSELECT pg_catalog.set_config('search_path', '', false);\nCREATE TABLE public.clientes (\n    id integer NOT NULL,\n    nombre text,\n    creado timestamp with time zone DEFAULT now()\n);\nALTER TABLE ONLY public.clientes\n    ADD CONSTRAINT clientes_pkey PRIMARY KEY (id);",
    [
      ['CREATE', 'keyword-ddl'],
      ['integer', 'type'],
      ['PRIMARY', 'keyword-ddl'],
    ],
    'postgres',
    {
      check: (el) => (spans(el, 'error').length ? ['error tokens drawn'] : []),
    },
  ),
  sql(
    'CODEV-A21-F01',
    'MySQL and MariaDB keyword set and dialect switch',
    'language="mysql" draws backtick names as quoted identifiers and knows MySQL keywords.',
    'select `a`, b from `t` limit 5',
    [
      ['`a`', 'identifier-quoted'],
      ['limit', 'keyword-dml'],
    ],
    'mysql',
  ),
  sql(
    'CODEV-A21-F02',
    'MySQL backtick identifiers and hash comments',
    'Backticks quote identifiers and # starts a line comment in MySQL.',
    'select `a b` from t # hash comment\nwhere x = 1',
    [
      ['`a b`', 'identifier-quoted'],
      ['# hash comment', 'comment', 'line'],
    ],
    'mysql',
  ),
  sql(
    'CODEV-A21-F03',
    'MySQL DELIMITER and stored routines',
    'DELIMITER lines change the terminator and a routine stays one statement.',
    'delimiter $$\ncreate procedure p() begin select 1; select 2; end$$\ndelimiter ;\nselect 3;',
    [['delimiter', 'keyword-control']],
    'mysql',
    {
      check: (el) => {
        const parts = splitStatements(el['code'], {
          language: 'mysql',
        }).filter((p) => p.terminator !== 'batch');
        const routine = parts[0]?.text ?? '';
        return parts.length === 2 &&
          routine.startsWith('create procedure') &&
          routine.includes('select 2;')
          ? []
          : [`${parts.length} statements, routine not one statement`];
      },
    },
  ),
  sql(
    'CODEV-A21-F06',
    'SQLite keyword set and dialect switch',
    'language="sqlite" knows PRAGMA and AUTOINCREMENT.',
    'pragma foreign_keys = on; create table t (id integer primary key autoincrement)',
    [
      ['pragma', 'keyword-control'],
      ['create', 'keyword-ddl'],
    ],
    'sqlite',
  ),
  sql(
    'CODEV-A21-F07',
    'SQLite parameters',
    '?, ?NNN, :name and @name are parameters in the sqlite dialect, but not inside strings.',
    "select ?, ?1, :name, @n from t where a = '?2'",
    [
      ['?', 'parameter'],
      ['?1', 'parameter'],
      [':name', 'parameter', 'named'],
      ['@n', 'parameter'],
    ],
    'sqlite',
  ),
  sql(
    'CODEV-A21-F09',
    'Oracle PL/SQL keyword set and dialect switch',
    'language="plsql" knows DECLARE/BEGIN blocks, DUAL and number types.',
    'declare v number; begin select 1 into v from dual; end;',
    [
      ['declare', 'keyword-control'],
      ['number', 'type'],
      ['dual', 'identifier', 'table'],
    ],
    'plsql',
  ),
  sql(
    'CODEV-A21-F10',
    'PL/SQL blocks, packages and terminators',
    'A slash alone on a line ends an anonymous block, so the two blocks are two statements.',
    'begin null; end;\n/\nbegin null; end;\n/',
    [['begin', 'keyword-control']],
    'plsql',
    {
      check: (el) => {
        const parts = splitStatements(el['code'], {
          language: 'plsql',
        }).filter((p) => p.terminator !== 'batch');
        return parts.length === 2
          ? []
          : [`${parts.length} statements, wanted 2`];
      },
    },
  ),
  sql(
    'CODEV-A21-F11',
    'Oracle q-quoted strings and bind variables',
    "q'[...]' is one string and :name is a bind variable.",
    "select q'[it's here]', :bind from dual",
    [
      ["q'[it's here]'", 'string', 'quoted'],
      [':bind', 'parameter', 'named'],
    ],
    'plsql',
  ),
];
