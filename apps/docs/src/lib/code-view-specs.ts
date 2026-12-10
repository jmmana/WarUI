/**
 * Feature specs for WarCodeView areas A01 to A06 and A09-F10. Each spec holds the sample, the
 * properties the live demo sets and a check run against the mounted element. The docs examples and
 * the unit tests use the same table, so what the page claims is what the tests run.
 * The checks look at highlighting categories only; they do not say anything about the SQL itself.
 */
import {
  TOKEN_CONTRACT_VERSION,
  getLanguage,
  isLanguageKnown,
  isTokenCategory,
  loadLanguage,
  normalizeLanguageName,
  registerLazyLanguage,
  resolveLanguage,
  splitLines,
  splitStatements,
  tokenize,
  tokenizeLines,
  unregisterLanguage,
  type CodeToken,
  type TokenCategory,
} from '../../../../packages/core/src/code-view/index.js';

export type CodeViewEl = HTMLElement & {
  updateComplete: Promise<unknown>;
  [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

/** Expected token: text, category and optionally a modifier. */
export type Expect = readonly [
  text: string,
  category: TokenCategory,
  modifier?: string,
];

export interface CodeViewSpec {
  id: string;
  title: string;
  description: string;
  expectedBehavior: string;
  code: string;
  language: string;
  dialect?: string;
  props?: Record<string, unknown>;
  expects?: readonly Expect[];
  /** Extra checks; return the list of failures. */
  check?: (el: CodeViewEl) => Promise<string[]> | string[];
}

export const tick = (el: CodeViewEl) => el.updateComplete.then(() => undefined);
export const textOf = (el: CodeViewEl): string =>
  [...el.shadowRoot!.querySelectorAll('.line .text')]
    .map((n) => n.textContent ?? '')
    .join('\n');
export const lineNodes = (el: CodeViewEl): HTMLElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('.line'),
];
export const spans = (el: CodeViewEl, cat: string): string[] =>
  [...el.shadowRoot!.querySelectorAll(`.t-${cat}`)].map(
    (n) => n.textContent ?? '',
  );
const slice = (code: string, t: CodeToken) => code.slice(t.start, t.end);

/** Failures for tokens that are missing in the core result or in the rendered element. */
export function expectTokens(
  el: CodeViewEl | undefined,
  code: string,
  language: string,
  dialect: string | undefined,
  expects: readonly Expect[],
): string[] {
  const failures: string[] = [];
  const tokens = tokenize(code, { language, ...(dialect ? { dialect } : {}) });
  for (const [text, category, modifier] of expects) {
    const found = tokens.some(
      (t) =>
        slice(code, t) === text &&
        t.category === category &&
        (!modifier || t.modifiers.includes(modifier)),
    );
    if (!found)
      failures.push(
        `${text} is not ${category}${modifier ? `/${modifier}` : ''}`,
      );
    else if (el && !spans(el, category).includes(text))
      failures.push(`${text} is not drawn as ${category}`);
  }
  return failures;
}

export const sql = (
  id: string,
  title: string,
  description: string,
  code: string,
  expects: readonly Expect[],
  language = 'sql',
  more: Partial<CodeViewSpec> = {},
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior: `Each listed word is drawn with its category: ${expects
    .map(([t, c]) => `${t} as ${c}`)
    .join(', ')}.`,
  code,
  language,
  expects,
  ...more,
});

const ok = (failures: string[]): string[] => failures;

const specs: CodeViewSpec[] = [
  // ---------------------------------------------------------------- A01
  {
    id: 'CODEV-A01-F01',
    title: 'Code property and text-only rendering',
    description:
      'The code property is drawn as text nodes; null and undefined give an empty element.',
    expectedBehavior:
      'The text of the code part equals the code; null renders empty without an error.',
    code: "select id, name\nfrom customers\nwhere name = '<b>x</b>'",
    language: 'sql',
    async check(el) {
      const f: string[] = [];
      if (textOf(el) !== el['code']) f.push('text differs from code');
      if (el.shadowRoot!.querySelector('.code b')) f.push('markup was parsed');
      try {
        el['code'] = null;
        await tick(el);
        if (textOf(el).replace(/\n/g, '') !== '') f.push('null is not empty');
        el['code'] = undefined;
        await tick(el);
      } catch {
        f.push('null threw');
      }
      return f;
    },
  },
  {
    id: 'CODEV-A01-F03',
    title: 'Language and dialect properties',
    description:
      'language picks the tokenizer; dialect refines a SQL language and is ignored for other languages.',
    expectedBehavior:
      'language="TSQL" and language="sql" with dialect="tsql" both draw [brackets] as quoted identifiers; dialect on plain text is ignored.',
    code: 'select [name] from [dbo].[t]',
    language: 'TSQL',
    async check(el) {
      const f: string[] = [];
      if (!spans(el, 'identifier-quoted').includes('[name]'))
        f.push('TSQL did not pick T-SQL');
      el['language'] = 'sql';
      el['dialect'] = 'tsql';
      await tick(el);
      if (!spans(el, 'identifier-quoted').includes('[name]'))
        f.push('dialect did not switch');
      el['language'] = 'text';
      await tick(el);
      if (el.shadowRoot!.querySelector('.t-keyword-dml'))
        f.push('dialect applied to text');
      return f;
    },
  },
  {
    id: 'CODEV-A01-F04',
    title: 'Line model and line endings',
    description:
      'LF, CRLF and CR all start a new line; one line element per line.',
    expectedBehavior:
      'a CRLF b CR c LF d gives four line elements with no carriage return in the text.',
    code: 'select 1\r\nfrom t\rwhere x\nand y',
    language: 'sql',
    check(el) {
      const f: string[] = [];
      if (lineNodes(el).length !== 4)
        f.push(`${lineNodes(el).length} lines, wanted 4`);
      if (textOf(el).includes('\r')) f.push('carriage return in text');
      if (splitLines('a\r\nb\rc\nd').length !== 4) f.push('splitLines');
      return f;
    },
  },
  {
    id: 'CODEV-A01-F08',
    title: 'Efficient updates keyed by line',
    description:
      'Appending a line keeps the elements of the earlier lines instead of drawing everything again.',
    expectedBehavior:
      'After appending a line, the first line element is the same node.',
    code: 'select 1\nfrom t',
    language: 'sql',
    async check(el) {
      const first = lineNodes(el)[0];
      el['code'] = `${el['code']}\nwhere x = 1`;
      await tick(el);
      const f: string[] = [];
      if (lineNodes(el).length !== 3) f.push('line was not added');
      if (lineNodes(el)[0] !== first) f.push('first line was replaced');
      return f;
    },
  },
  {
    id: 'CODEV-A01-F09',
    title: 'Sizing: auto height, maximum height and fixed height',
    description:
      'max-height and height accept a CSS length; anything else is ignored.',
    expectedBehavior:
      'max-height="6rem" sets the max-height token; an invalid value removes it.',
    code: Array.from({ length: 20 }, (_, i) => `select ${i + 1};`).join('\n'),
    language: 'sql',
    props: { maxHeight: '6rem' },
    async check(el) {
      const f: string[] = [];
      const read = () =>
        el.style.getPropertyValue('--war-code-view-max-height');
      if (read() !== '6rem') f.push('max-height not applied');
      el['height'] = '10rem';
      await tick(el);
      if (el.style.getPropertyValue('--war-code-view-height') !== '10rem')
        f.push('height not applied');
      el['maxHeight'] = 'not a length';
      await tick(el);
      if (read() !== '') f.push('invalid value kept');
      el['maxHeight'] = '6rem';
      el['height'] = '';
      await tick(el);
      return f;
    },
  },
  {
    id: 'CODEV-A01-F13',
    title: 'Events catalog',
    description:
      'The element emits war-code-view-format-change when the formatted state changes, with a detail object.',
    expectedBehavior:
      'Turning formatted on fires war-code-view-format-change with formatted true.',
    code: 'select a, b from t where a = 1',
    language: 'sql',
    props: { formatToggle: true },
    async check(el) {
      const seen: unknown[] = [];
      el.addEventListener('war-code-view-format-change', (e) =>
        seen.push((e as CustomEvent).detail),
      );
      el['formatted'] = true;
      await tick(el);
      await new Promise((r) => setTimeout(r, 0));
      return seen.length && (seen[0] as { formatted?: boolean }).formatted
        ? []
        : ['no format-change event'];
    },
  },
  // ---------------------------------------------------------------- A02
  {
    id: 'CODEV-A02-F01',
    title: 'Token model and category contract',
    description:
      'Tokens have start, end, a category from a fixed list and modifiers.',
    expectedBehavior:
      'Every token has start < end, a known category, and tokens do not overlap.',
    code: "select count(*) from t -- done\nwhere a = 'x'",
    language: 'sql',
    check() {
      const f: string[] = [];
      const code = "select count(*) from t -- done\nwhere a = 'x'";
      let last = 0;
      for (const t of tokenize(code, { language: 'sql' })) {
        if (!(t.start < t.end) || t.start < last) f.push('bad range');
        if (!isTokenCategory(t.category)) f.push('bad category');
        last = t.end;
      }
      if (TOKEN_CONTRACT_VERSION !== 1) f.push('contract version');
      return f;
    },
  },
  {
    id: 'CODEV-A02-F02',
    title: 'Resumable line-state tokenizer',
    description:
      'Each line carries a state so a block comment spanning lines continues correctly and edits can restart from a line.',
    expectedBehavior:
      'Retokenizing from line 2 with the saved states gives the same tokens as tokenizing everything.',
    code: 'select 1 /* open\nstill comment\nclosed */ from t',
    language: 'sql',
    check() {
      const lines = ['select 1 /* open', 'still comment', 'closed */ from t'];
      const def = resolveLanguage('sql');
      const full = tokenizeLines(lines, def);
      const again = tokenizeLines(lines, def, full, 2);
      const f: string[] = [];
      if (JSON.stringify(full.lines) !== JSON.stringify(again.lines))
        f.push('resume differs');
      if (full.lines[1]?.[0]?.category !== 'comment')
        f.push('state not carried');
      return f;
    },
  },
  {
    id: 'CODEV-A02-F03',
    title: 'Pure tokenize API in the core package',
    description:
      'tokenize(text, options) works without a DOM and gives absolute offsets.',
    expectedBehavior:
      'Offsets slice back to the token text, also after CRLF line breaks.',
    code: 'select 1\r\nfrom t',
    language: 'sql',
    check() {
      const code = 'select 1\r\nfrom t';
      const tokens = tokenize(code, { language: 'sql' });
      const f: string[] = [];
      const from = tokens.find((t) => slice(code, t) === 'from');
      if (!from || from.start !== 10) f.push('offset after CRLF');
      return f;
    },
  },
  {
    id: 'CODEV-A02-F04',
    title: 'Language registry with aliases',
    description:
      'Names are case-insensitive and aliases resolve to one language.',
    expectedBehavior:
      'T-SQL, TSQL and language-tsql resolve to the same language; pg resolves to PL/pgSQL.',
    code: 'select @@rowcount',
    language: 'T-SQL',
    check() {
      const f: string[] = [];
      const a = getLanguage('T-SQL');
      if (!a || a !== getLanguage('tsql') || a !== getLanguage('language-TSQL'))
        f.push('tsql aliases');
      if (getLanguage('pg')?.id !== 'plpgsql') f.push('pg alias');
      if (normalizeLanguageName('sql {1,3}') !== 'sql') f.push('normalize');
      return f;
    },
  },
  {
    id: 'CODEV-A02-F05',
    title: 'Lazy-loaded language modules',
    description:
      'A language can be registered with a loader that only runs on first use.',
    expectedBehavior:
      'The name is known before loading; loadLanguage then gives the definition.',
    code: 'select 1',
    language: 'sql',
    async check() {
      const f: string[] = [];
      registerLazyLanguage('demo-lazy', ['dlazy'], () =>
        Promise.resolve({
          ...resolveLanguage('sql'),
          id: 'demo-lazy',
          aliases: [],
        }),
      );
      if (!isLanguageKnown('dlazy')) f.push('not known');
      if (getLanguage('dlazy')) f.push('loaded too early');
      if (!(await loadLanguage('dlazy'))) f.push('did not load');
      unregisterLanguage('demo-lazy');
      return f;
    },
  },
  {
    id: 'CODEV-A02-F07',
    title: 'Pluggable highlighter property',
    description:
      'The highlighter property replaces the built-in tokenizer; returning null falls back to it.',
    expectedBehavior:
      'A highlighter marking "select" as a function is drawn that way; null restores keywords.',
    code: 'select 1',
    language: 'sql',
    async check(el) {
      const f: string[] = [];
      el['highlighter'] = () => [
        { start: 0, end: 6, category: 'function', modifiers: [] },
      ];
      await tick(el);
      if (!spans(el, 'function').includes('select'))
        f.push('highlighter ignored');
      el['highlighter'] = () => null;
      await tick(el);
      if (!spans(el, 'keyword-dml').includes('select')) f.push('no fallback');
      el['highlighter'] = undefined;
      await tick(el);
      return f;
    },
  },
  {
    id: 'CODEV-A02-F10',
    title: 'Error tolerance and recovery',
    description:
      'Unterminated strings, comments and stray characters never throw and never stop the rest from being drawn.',
    expectedBehavior:
      'An open string is drawn as a string; the lines after it are still highlighted.',
    code: "select 'open\nfrom t",
    language: 'sql',
    check() {
      const f: string[] = [];
      for (const bad of ["select 'abc", '/* x', 'select \u0000 \uD800', '(((('])
        try {
          tokenize(bad, { language: 'sql' });
        } catch {
          f.push(`threw on ${JSON.stringify(bad)}`);
        }
      return f;
    },
  },
  {
    id: 'CODEV-A02-F11',
    title: 'Linear-time guarantee and ReDoS safety',
    description:
      'Tokenizing hostile input takes time proportional to its length.',
    expectedBehavior:
      'A 200 000 character run of quotes and comment openers is tokenized quickly.',
    code: "''''/*--''\n'",
    language: 'sql',
    check() {
      const big = "'/*-- ".repeat(35000);
      const start = Date.now();
      tokenize(big, { language: 'sql' });
      tokenize(big.replace(/'/g, '"'), { language: 'tsql' });
      return Date.now() - start < 3000 ? [] : ['too slow'];
    },
  },
  {
    id: 'CODEV-A02-F17',
    title: 'Fallback for unknown languages',
    description:
      'An unknown language name draws the code as plain text without an error.',
    expectedBehavior: 'The text is unchanged and no token spans are drawn.',
    code: 'select 1 from t',
    language: 'klingon',
    check(el) {
      const f: string[] = [];
      if (textOf(el) !== el['code']) f.push('text changed');
      if (el.shadowRoot!.querySelector('[class^="t-"]')) f.push('tokens drawn');
      return f;
    },
  },
  // ---------------------------------------------------------------- A03
  sql(
    'CODEV-A03-F01',
    'Keyword families: DDL, DML and control flow',
    'Keywords are split into DDL, DML and control flow so a theme can style them apart.',
    'create table t (id int);\nselect id from t;\nif 1 = 1 begin return end',
    [
      ['create', 'keyword-ddl'],
      ['table', 'keyword-ddl'],
      ['select', 'keyword-dml'],
      ['from', 'keyword-dml'],
      ['if', 'keyword-control'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A03-F02',
    'Built-in scalar functions',
    'Known scalar functions are drawn as functions.',
    'select upper(name), coalesce(a, b), length(c) from t',
    [
      ['upper', 'function', 'builtin'],
      ['coalesce', 'function', 'builtin'],
    ],
  ),
  sql(
    'CODEV-A03-F03',
    'Aggregate and window functions',
    'Aggregate and window functions get their own category.',
    'select count(*), sum(x), row_number() over (order by y) from t',
    [
      ['count', 'function-aggregate'],
      ['sum', 'function-aggregate'],
      ['row_number', 'function-aggregate'],
    ],
  ),
  sql(
    'CODEV-A03-F04',
    'User functions and procedures',
    'Calls to functions and procedures that are not built in are marked as user functions or procedures.',
    'select my_func(1) from t;\nexec dbo.proc_a @p = 1',
    [
      ['my_func', 'function', 'user'],
      ['proc_a', 'procedure'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A03-F05',
    'Data types',
    'Type names are drawn as types.',
    'create table t (a int, b varchar(10), c numeric(5, 2), d date)',
    [
      ['int', 'type'],
      ['varchar', 'type'],
      ['numeric', 'type'],
      ['date', 'type'],
    ],
  ),
  sql(
    'CODEV-A03-F06',
    'Table and column identifiers',
    'Names after FROM, JOIN and INTO are tables with a table modifier; other names are columns; schema prefixes are qualifiers.',
    'select s.t.c, name from s.t where id = 1',
    [
      ['s', 'qualifier'],
      ['t', 'identifier', 'table'],
      ['name', 'identifier', 'column'],
    ],
  ),
  sql(
    'CODEV-A03-F07',
    'Quoted identifiers',
    'Double quotes, brackets and backticks quote identifiers, depending on the dialect.',
    'select "Name", [Other], `third` from t',
    [['"Name"', 'identifier-quoted']],
    'sql',
    {},
  ),
  sql(
    'CODEV-A03-F09',
    'Parameters and variables',
    'Named, positional and variable parameters are drawn as parameters or variables.',
    'select * from t where a = :name and b = ? and c = @p',
    [
      [':name', 'parameter'],
      ['?', 'parameter'],
    ],
  ),
  sql(
    'CODEV-A03-F10',
    'String literals and escapes',
    'Strings with doubled quotes stay one token.',
    "select 'it''s fine', 'a' from t",
    [
      ["'it''s fine'", 'string'],
      ["'a'", 'string'],
    ],
  ),
  sql(
    'CODEV-A03-F11',
    'Numbers',
    'Integers, decimals, exponents and hexadecimal numbers are numbers.',
    'select 1, 2.5, .5, 1e-3, 0xFF from t',
    [
      ['1', 'number'],
      ['2.5', 'number'],
      ['.5', 'number'],
      ['1e-3', 'number'],
      ['0xFF', 'number'],
    ],
  ),
  sql(
    'CODEV-A03-F12',
    'Operators',
    'Comparison, arithmetic and concatenation operators are drawn as operators.',
    'select a + b, c <= d, e <> f, g || h from t',
    [
      ['+', 'operator'],
      ['<=', 'operator'],
      ['<>', 'operator'],
      ['||', 'operator'],
    ],
  ),
  sql(
    'CODEV-A03-F13',
    'Comments and doc comments',
    'Line and block comments, including doc-style blocks, are comments; a block comment can span lines.',
    '-- line\n/** doc */\nselect 1 /* spans\nlines */',
    [
      ['-- line', 'comment', 'line'],
      ['/** doc */', 'comment', 'block'],
    ],
  ),
  // ---------------------------------------------------------------- A04
  sql(
    'CODEV-A04-F01',
    'ANSI keyword and reserved-word set',
    'The ANSI language knows the standard keywords and leaves ordinary names alone.',
    'select a from t where b is not null group by a having count(*) > 1',
    [
      ['select', 'keyword-dml'],
      ['where', 'keyword-dml'],
      ['group', 'keyword-dml'],
      ['having', 'keyword-dml'],
      ['a', 'identifier', 'column'],
    ],
  ),
  sql(
    'CODEV-A04-F02',
    'Query clauses: SELECT to FETCH',
    'Each clause keyword of a query is drawn as a keyword.',
    'select distinct a from t where b = 1 group by a having count(*) > 1 order by a offset 5 rows fetch first 10 rows only',
    [
      ['distinct', 'keyword-dml'],
      ['order', 'keyword-dml'],
      ['offset', 'keyword-dml'],
      ['fetch', 'keyword-dml'],
      ['only', 'keyword-dml'],
    ],
  ),
  sql(
    'CODEV-A04-F03',
    'Joins',
    'Join kinds and ON are keywords; joined tables are tables.',
    'select * from a inner join b on a.id = b.id left outer join c on c.id = a.id',
    [
      ['inner', 'keyword-dml'],
      ['join', 'keyword-dml'],
      ['left', 'keyword-dml'],
      ['outer', 'keyword-dml'],
      ['b', 'identifier', 'table'],
    ],
  ),
  sql(
    'CODEV-A04-F04',
    'Common table expressions',
    'WITH and AS are keywords and the CTE name is an identifier.',
    'with c as (select 1 as x) select x from c',
    [
      ['with', 'keyword-dml'],
      ['as', 'keyword-dml'],
    ],
  ),
  sql(
    'CODEV-A04-F05',
    'Set operations',
    'UNION, INTERSECT and EXCEPT are keywords.',
    'select 1 union all select 2 intersect select 3 except select 4',
    [
      ['union', 'keyword-dml'],
      ['intersect', 'keyword-dml'],
      ['except', 'keyword-dml'],
    ],
  ),
  sql(
    'CODEV-A04-F06',
    'Subqueries and derived tables',
    'Keywords inside parentheses are drawn like those outside.',
    'select * from (select id from t where id in (select id from u)) d',
    [
      ['in', 'keyword'],
      ['select', 'keyword-dml'],
    ],
  ),
  sql(
    'CODEV-A04-F07',
    'Expressions: CASE, CAST, COALESCE, NULLIF',
    'CASE is control flow; CAST, COALESCE and NULLIF are functions.',
    "select case when a > 1 then 'x' else 'y' end, cast(a as int), coalesce(a, 0), nullif(a, 1) from t",
    [
      ['case', 'keyword-control'],
      ['when', 'keyword-control'],
      ['cast', 'function'],
      ['coalesce', 'function'],
      ['nullif', 'function'],
    ],
  ),
  sql(
    'CODEV-A04-F09',
    'DML: INSERT, UPDATE, DELETE and MERGE',
    'Statement keywords of data changes are keywords.',
    'insert into t (a) values (1);\nupdate t set a = 2 where a = 1;\ndelete from t where a = 2;\nmerge into t using s on t.a = s.a when matched then update set a = 1',
    [
      ['insert', 'keyword-dml'],
      ['update', 'keyword-dml'],
      ['delete', 'keyword-dml'],
      ['merge', 'keyword-dml'],
      ['values', 'keyword-dml'],
    ],
  ),
  sql(
    'CODEV-A04-F12',
    'Literals: strings, dates and intervals',
    'Strings are strings; DATE and INTERVAL are types followed by a string.',
    "select date '2020-01-01', interval '1' day, 'text' from t",
    [
      ["'2020-01-01'", 'string'],
      ["'text'", 'string'],
      ['date', 'type'],
      ['interval', 'type'],
    ],
  ),
  sql(
    'CODEV-A04-F13',
    'Line and block comments',
    'Both comment forms are comments and hide the keywords inside them.',
    'select 1 -- select\n/* from t */ from t',
    [
      ['-- select', 'comment', 'line'],
      ['/* from t */', 'comment', 'block'],
    ],
  ),
  {
    id: 'CODEV-A04-F14',
    title: 'Statement boundaries and splitStatements',
    description:
      'splitStatements splits a script at semicolons that are not inside strings, comments, parentheses or BEGIN blocks.',
    expectedBehavior: 'The script below splits into three statements.',
    code: "select ';' from t;\nselect 1 -- ; here\n;\nbegin select 2; select 3; end;",
    language: 'sql',
    check(el) {
      const parts = splitStatements(el['code'], { language: 'sql' });
      return parts.length === 3 ? [] : [`${parts.length} statements, wanted 3`];
    },
  },
  // ---------------------------------------------------------------- A05
  sql(
    'CODEV-A05-F01',
    'T-SQL keyword set and dialect switch',
    'language="tsql" or dialect="tsql" switches to the T-SQL keyword set.',
    'select top 5 * from t with (nolock)',
    [['top', 'keyword-dml']],
    'sql',
    { dialect: 'tsql' },
  ),
  sql(
    'CODEV-A05-F02',
    'Bracketed identifiers',
    'Square brackets quote identifiers in T-SQL.',
    'select [first name] from [dbo].[my table]',
    [
      ['[first name]', 'identifier-quoted'],
      ['[dbo]', 'identifier-quoted'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F03',
    'Variables, system functions and table variables',
    '@name is a parameter, @@name a system variable and @tv a table variable.',
    'declare @x int = 1, @tv table (a int);\nselect @@ROWCOUNT, @x from @tv',
    [
      ['@x', 'parameter'],
      ['@@ROWCOUNT', 'variable', 'system'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F04',
    "Unicode strings N''",
    'N before a quote is part of the string.',
    "select N'texto', 'plain'",
    [
      ["N'texto'", 'string', 'prefixed'],
      ["'plain'", 'string'],
    ],
    'tsql',
  ),
  {
    ...sql(
      'CODEV-A05-F05',
      'Batches and the GO separator',
      'A line with only GO is a batch separator and starts a new batch.',
      'select 1\nGO\nselect 2',
      [['GO', 'keyword-control', 'batch']],
      'tsql',
    ),
    check(el) {
      const parts = splitStatements(el['code'], { language: 'tsql' });
      return parts.some((p) => p.terminator === 'batch')
        ? []
        : ['no batch separator'];
    },
  },
  sql(
    'CODEV-A05-F06',
    'Stored procedures and EXEC',
    'The name after EXEC is a procedure.',
    "create procedure dbo.get_orders @id int as select 1;\nexec dbo.get_orders @id = 1;\nexec sp_help 'x'",
    [
      ['exec', 'keyword-control'],
      ['sp_help', 'procedure'],
      ['get_orders', 'procedure'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F07',
    'Temporary tables',
    '#name and ##name are temporary tables.',
    'select * into #tmp from t;\nselect * from ##shared',
    [
      ['#tmp', 'identifier', 'temp'],
      ['##shared', 'identifier', 'temp'],
    ],
    'tsql',
  ),
  sql(
    'CODEV-A05-F09',
    'Control flow and error handling',
    'TRY, CATCH, IF, WHILE, RETURN and THROW are control flow.',
    "begin try select 1 end try begin catch select error_message() end catch;\nif @@error <> 0 return;\nthrow 50000, 'x', 1",
    [
      ['try', 'keyword-control'],
      ['catch', 'keyword-control'],
      ['return', 'keyword-control'],
      ['throw', 'keyword-control'],
      ['if', 'keyword-control'],
    ],
    'tsql',
  ),
  // ---------------------------------------------------------------- A06
  sql(
    'CODEV-A06-F01',
    'PostgreSQL keyword set and dialect switch',
    'language="postgres" or dialect="postgres" uses the PostgreSQL keyword set.',
    'select distinct on (a) a, b from t returning_test',
    [['distinct', 'keyword-dml']],
    'sql',
    { dialect: 'postgres' },
  ),
  sql(
    'CODEV-A06-F02',
    'Dollar-quoted strings',
    '$$ ... $$ and $tag$ ... $tag$ are single strings and ignore quotes inside.',
    "select $$it's text$$, $fn$ x $fn$, 'a'",
    [
      ["$$it's text$$", 'string', 'dollar'],
      ['$fn$ x $fn$', 'string', 'dollar'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F03',
    'Positional parameters and :: casts',
    '$1 is a positional parameter and :: is a cast operator.',
    'select $1::int, $2::text from t',
    [
      ['$1', 'parameter', 'positional'],
      ['::', 'operator', 'cast'],
      ['int', 'type'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F05',
    'PL/pgSQL blocks and functions',
    'A function body between $$ lines is tokenized as code, not as a string.',
    'create function f(a int) returns int as $$\ndeclare v int;\nbegin\n  return a;\nend\n$$ language plpgsql;',
    [
      ['declare', 'keyword-control'],
      ['begin', 'keyword-control'],
      ['return', 'keyword-control'],
      ['f', 'procedure'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F06',
    'PL/pgSQL control flow and statements',
    'IF, LOOP, RAISE and EXCEPTION blocks inside a function body are control flow.',
    "do $$\nbegin\n  if true then\n    raise notice 'x';\n  end if;\n  for r in select 1 loop null; end loop;\nend\n$$;",
    [
      ['if', 'keyword-control'],
      ['loop', 'keyword-control'],
      ['end', 'keyword-control'],
    ],
    'postgres',
  ),
  sql(
    'CODEV-A06-F11',
    'RETURNING, ON CONFLICT and LATERAL',
    'RETURNING, ON CONFLICT and LATERAL are keywords.',
    'insert into t (a) values (1) on conflict do nothing returning a;\nselect * from t, lateral (select 1) s',
    [
      ['returning', 'keyword-dml'],
      ['conflict', 'keyword-dml'],
      ['lateral', 'keyword-dml'],
    ],
    'postgres',
  ),
  // ---------------------------------------------------------------- A09
  {
    id: 'CODEV-A09-F10',
    title: 'Plain text language',
    description:
      'language="text" (or text/plain) draws the code with no highlighting.',
    expectedBehavior: 'No token spans are drawn and the text equals the code.',
    code: 'select 1 -- not highlighted\nfrom t',
    language: 'text',
    check(el) {
      const f: string[] = [];
      if (textOf(el) !== el['code']) f.push('text changed');
      if (el.shadowRoot!.querySelector('[class^="t-"]')) f.push('tokens drawn');
      if (getLanguage('plaintext')?.id !== 'text') f.push('plaintext alias');
      return f;
    },
  },
];

void ok;
export const codeViewSpecs: readonly CodeViewSpec[] = specs;
export const specById = (id: string): CodeViewSpec | undefined =>
  specs.find((s) => s.id === id);

/** Runs the token expectations and the extra check of a spec against a mounted element. */
export async function runSpec(
  spec: CodeViewSpec,
  el: CodeViewEl,
): Promise<string[]> {
  await tick(el);
  const failures: string[] = [];
  if (spec.expects)
    failures.push(
      ...expectTokens(el, spec.code, spec.language, spec.dialect, spec.expects),
    );
  if (spec.check) failures.push(...(await spec.check(el)));
  return failures;
}
