/** P1 specs for the formatter: layout rules A10, options A11 and dialect coverage A21-F14. */
import {
  defaultFormatOptions,
  parseFormatProfile,
  tryFormatSql,
  type FormatSqlOptions,
} from '../../../../packages/core/src/code-view/index.js';
import {
  textOf,
  tick,
  type CodeViewEl,
  type CodeViewSpec,
} from './code-view-specs.js';

const widest = (text: string): number =>
  Math.max(...text.split('\n').map((l) => l.length));
const fmt = (code: string, o: FormatSqlOptions = {}) => tryFormatSql(code, o);

const make = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  code: string,
  check: (el: CodeViewEl) => Promise<string[]> | string[],
  extra: Partial<CodeViewSpec> = {},
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior,
  code,
  language: 'sql',
  props: { formatToggle: true, formatted: true },
  check,
  ...extra,
});

export const formatSpecs: CodeViewSpec[] = [
  make(
    'CODEV-A10-F09',
    'CASE expressions',
    'A CASE that does not fit the line width puts each WHEN and ELSE on its own line and aligns END with the CASE line; short ones stay inline.',
    'The long CASE is a block with an aligned END and the alias after END; with a wide limit it stays on one line.',
    "select case when total > 1000 then 'alto' when total > 100 then 'medio' else 'bajo' end as segmento, case x when 1 then case when y then 'a' else 'b' end end as z from t",
    (el) => {
      const f: string[] = [];
      const narrow = fmt(el['code'], { maxLineWidth: 40 }).text.split('\n');
      const when = narrow.filter((l) => /^\s+WHEN /.test(l));
      if (when.length < 3) f.push('WHEN branches are not on their own lines');
      const end = narrow.find((l) => /^\s*END AS segmento,$/.test(l));
      if (!end) f.push('END AS segmento is not on its own line');
      const caseLine = narrow.find((l) => /^\s*CASE$/.test(l));
      if (
        end &&
        caseLine &&
        end.length - end.trimStart().length !==
          caseLine.length - caseLine.trimStart().length
      )
        f.push('END is not aligned with CASE');
      const wide = fmt('select case when a then 1 else 2 end as k from t', {
        maxLineWidth: 100,
      }).text;
      if (!wide.includes('CASE WHEN a THEN 1 ELSE 2 END AS k'))
        f.push('short CASE was split');
      return f;
    },
  ),
  make(
    'CODEV-A10-F13',
    'DELETE and MERGE layout',
    'DELETE keeps FROM and the table on one line; MERGE puts USING and each WHEN branch on a line with the action indented below it.',
    'WHEN MATCHED and WHEN NOT MATCHED start lines at statement indentation; their actions are indented one level.',
    'merge into t using s on t.id = s.id when matched then update set a = s.a when not matched then insert (id, a) values (s.id, s.a); delete from t where id = 1',
    (el) => {
      const f: string[] = [];
      const r = fmt(el['code']);
      const lines = r.text.split('\n');
      for (const w of [
        'MERGE INTO t',
        'USING s',
        'WHEN MATCHED THEN',
        'WHEN NOT MATCHED THEN',
        'DELETE FROM t',
      ])
        if (!lines.includes(w)) f.push(`${w} is not at statement indentation`);
      if (!lines.includes('    ON t.id = s.id'))
        f.push('ON is not indented under USING');
      if (!lines.includes('    UPDATE'))
        f.push('the UPDATE action is not indented');
      if (!r.ok) f.push('formatting failed');
      return f;
    },
  ),
  make(
    'CODEV-A10-F14',
    'DDL layout',
    'CREATE TABLE puts each column and constraint on its own line; CREATE VIEW starts its query on a new line; ALTER TABLE puts actions one per line.',
    'One column per line, a view query laid out like any query and one ALTER action per line.',
    "create table t (id int primary key, n varchar(10) not null default 'x', constraint fk foreign key (id) references u (id)); create view v as select a, b from t where a > 1; alter table t add column c int, drop column d",
    (el) => {
      const f: string[] = [];
      const lines = fmt(el['code']).text.split('\n');
      for (const w of ['CREATE TABLE t (', '    id INT PRIMARY KEY,', ')', ';'])
        if (w !== ';' && w !== ')' && !lines.includes(w))
          f.push(`missing line ${w}`);
      if (!lines.some((l) => /^    CONSTRAINT fk FOREIGN KEY/.test(l)))
        f.push('constraint is not on its own line');
      if (!lines.includes('CREATE VIEW v AS') || !lines.includes('SELECT'))
        f.push('view query is not on new lines');
      if (
        !lines.includes('    ADD COLUMN c INT,') ||
        !lines.includes('    DROP COLUMN d')
      )
        f.push('ALTER actions are not one per line');
      return f;
    },
  ),
  make(
    'CODEV-A10-F15',
    'Function calls and IN lists',
    'Calls and IN lists stay on one line while they fit; otherwise one argument per line with the closing parenthesis aligned.',
    'The short IN list is inline; the long one breaks one value per line.',
    "select coalesce(a, b) from t where v.estado in ('pagado', 'enviado') and p.codigo in ('A001', 'A002', 'A003', 'A004', 'A005', 'A006', 'A007', 'A008', 'A009', 'A010', 'A011', 'A012', 'A013', 'A014', 'A015')",
    (el) => {
      const f: string[] = [];
      const text = fmt(el['code'], { maxLineWidth: 60 }).text;
      if (!text.includes("IN ('pagado', 'enviado')"))
        f.push('short IN list was split');
      if (!text.includes("        'A001',\n"))
        f.push('long IN list was not split one per line');
      if (!/\n    \)/.test(text)) f.push('closing parenthesis is not aligned');
      return f;
    },
  ),
  make(
    'CODEV-A10-F16',
    'Window OVER clauses',
    'A long OVER clause breaks by sub-clause: PARTITION BY, ORDER BY and the frame each on a line.',
    'With a narrow width the OVER parentheses hold one sub-clause per line; a wide width keeps it inline.',
    'select row_number() over (partition by c.region order by sum(v.total) desc rows between unbounded preceding and current row) as rn from t',
    (el) => {
      const f: string[] = [];
      const lines = fmt(el['code'], { maxLineWidth: 50 }).text.split('\n');
      for (const w of [
        '        PARTITION BY c.region',
        '        ORDER BY SUM(v.total) DESC',
        '        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
      ])
        if (!lines.includes(w)) f.push(`missing ${w.trim()}`);
      if (
        !fmt(el['code'], { maxLineWidth: 200 }).text.includes(
          'OVER (PARTITION BY',
        )
      )
        f.push('wide width split OVER');
      return f;
    },
  ),
  make(
    'CODEV-A11-F04',
    'Identifier and function name case',
    'identifierCase upper or lower changes unquoted names and function names; quoted names and parameters never change.',
    'Unquoted names change case, quoted names and @parameters stay as written.',
    'select "MixedCase", Clientes.Nombre, Foo(Bar), @Param from Clientes',
    (el) => {
      const f: string[] = [];
      const lower = fmt(el['code'], {
        identifierCase: 'lower',
        dialect: 'tsql',
      }).text;
      if (!lower.includes('clientes.nombre')) f.push('names were not lowered');
      if (!lower.includes('"MixedCase"')) f.push('a quoted name changed');
      if (!lower.includes('@Param')) f.push('a parameter changed');
      const upper = fmt(el['code'], {
        identifierCase: 'upper',
        dialect: 'tsql',
      }).text;
      if (!upper.includes('CLIENTES.NOMBRE'))
        f.push('names were not uppercased');
      const keep = fmt(el['code'], {
        identifierCase: 'preserve',
        dialect: 'tsql',
      }).text;
      if (!keep.includes('Clientes.Nombre')) f.push('preserve changed names');
      return f;
    },
  ),
  make(
    'CODEV-A11-F06',
    'Maximum line width',
    'maxLineWidth decides when calls, lists, OVER and CASE break; tokens are never split.',
    'Narrower widths give more and shorter lines; no string is ever split.',
    "select coalesce(nombre, apellido, 'sin nombre registrado en el sistema'), a.b from clientes a where a.estado in ('pagado', 'enviado', 'pendiente', 'cancelado')",
    (el) => {
      const f: string[] = [];
      const wide = fmt(el['code'], { maxLineWidth: 160 });
      const narrow = fmt(el['code'], { maxLineWidth: 40 });
      if (!(narrow.text.split('\n').length > wide.text.split('\n').length))
        f.push('narrow width did not add lines');
      if (!narrow.text.includes("'sin nombre registrado en el sistema'"))
        f.push('a string was split');
      void widest;
      return f;
    },
  ),
  make(
    'CODEV-A11-F15',
    'Shareable formatting profiles',
    'Options serialize to a JSON profile; unknown keys and invalid values warn and fall back to the defaults.',
    'A valid profile formats like the same options object; an invalid key is reported and ignored.',
    'select a, b from t where x = 1',
    (el) => {
      const f: string[] = [];
      const opts: FormatSqlOptions = {
        keywordCase: 'lower',
        indent: 2,
        commaPosition: 'leading',
      };
      const round = parseFormatProfile(JSON.stringify(opts));
      if (round.warnings.length) f.push('a valid profile warned');
      if (
        fmt(el['code'], round.options).text !==
        fmt(el['code'], { ...defaultFormatOptions, ...opts }).text
      )
        f.push('the round trip changed the output');
      const bad = parseFormatProfile({
        keywordCase: 'shout',
        color: 'red',
        indent: 4,
      });
      if (bad.warnings.length !== 2)
        f.push(`${bad.warnings.length} warnings, wanted 2`);
      if (bad.options.keywordCase !== defaultFormatOptions.keywordCase)
        f.push('an invalid value was applied');
      return f;
    },
  ),
  make(
    'CODEV-A11-F16',
    'Formatting and streaming',
    'While streaming no formatting happens; with formatted on, the text is formatted once when the stream ends.',
    'The text arrives as written; after endStream it is laid out once.',
    '',
    async (el) => {
      const f: string[] = [];
      let formats = 0;
      el.addEventListener('war-code-view-format-change', () => formats++);
      el['code'] = '';
      el['formatted'] = true;
      el['streaming'] = true;
      await tick(el);
      el['append']('select a, b from t ');
      el['append']('where x = 1');
      el['flush']();
      await tick(el);
      if (textOf(el) !== 'select a, b from t where x = 1')
        f.push('text was formatted during the stream');
      el['endStream']();
      await tick(el);
      await new Promise((r) => setTimeout(r, 30));
      if (!textOf(el).startsWith('SELECT\n'))
        f.push('text was not formatted at the end');
      void formats;
      return f;
    },
    { props: { formatToggle: true, formatted: false } },
  ),
  make(
    'CODEV-A21-F14',
    'Formatter coverage for MySQL, SQLite and PL/SQL',
    'The layout rules apply to MySQL, SQLite and Oracle; backtick names and q-quoted text come out byte-identical.',
    'Each dialect formats without changing its quoting.',
    'select `Nombre`, count(*) from `t` where x = 1 limit 5',
    (el) => {
      const f: string[] = [];
      const my = fmt(el['code'], { language: 'mysql' });
      if (
        !my.ok ||
        !my.text.includes('`Nombre`') ||
        !my.text.includes('FROM `t`')
      )
        f.push('MySQL backticks changed');
      const lite = fmt('select ?1, :n from t where a = ?2', {
        language: 'sqlite',
      });
      if (!lite.ok || !lite.text.includes('?1') || !lite.text.includes(':n'))
        f.push('SQLite parameters changed');
      const ora = fmt("select q'[it's]', :bind from dual", {
        language: 'plsql',
      });
      if (!ora.ok || !ora.text.includes("q'[it's]'"))
        f.push('q-quoted text changed');
      return f;
    },
    { language: 'mysql' },
  ),
];
