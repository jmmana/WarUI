/** P1 specs that exercise the pure core helpers: language authoring, detection, overlays, diff, safety. */
import {
  applyOverlays,
  defineLanguage,
  dedent,
  detectDialect,
  detectLanguage,
  diffLines,
  diffTokens,
  displayWidth,
  findSuspicious,
  graphemes,
  parseFenceInfo,
  renderStaticHtml,
  schemaDiagnostics,
  stripInvisible,
  tokenize,
  toMarkdownFence,
  trimBlankLines,
  unregisterLanguage,
  verdictDiagnostics,
} from '../../../../packages/core/src/code-view/index.js';
import { textOf, tick, spans, type CodeViewSpec } from './code-view-specs.js';

const spec = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  code: string,
  check: CodeViewSpec['check'],
  extra: Partial<CodeViewSpec> = {},
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior,
  code,
  language: 'sql',
  check,
  ...extra,
});

export const coreSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A02-F06',
    'Language definition authoring API',
    'defineLanguage builds a language from keyword sets and delimiters; an invalid definition fails at registration with the field name.',
    'The mini language draws its keywords, comments and strings; a bad definition throws a message naming the field.',
    'let x = 1 // note\nprint "hi" /* a\nb */',
    async (el) => {
      const f: string[] = [];
      unregisterLanguage('mini');
      defineLanguage({
        id: 'mini',
        keywords: ['let', 'print'],
        lineComment: '//',
        blockComment: ['/*', '*/'],
      });
      el['language'] = 'mini';
      await tick(el);
      if (!spans(el, 'keyword').includes('let')) f.push('keyword not drawn');
      if (!spans(el, 'comment').includes('// note'))
        f.push('line comment not drawn');
      if (!spans(el, 'string').includes('"hi"')) f.push('string not drawn');
      try {
        defineLanguage({ id: 'bad', keywords: 'x' as unknown as string[] });
        f.push('an invalid definition was accepted');
      } catch (e) {
        if (!String((e as Error).message).includes('keywords'))
          f.push('message does not name the field');
      }
      unregisterLanguage('mini');
      return f;
    },
    { language: 'text' },
  ),
  spec(
    'CODEV-A02-F09',
    'Token overlay API',
    'Overlays add categories or modifiers on top of the lexical tokens without changing the text.',
    'The overlay splits one token in two and marks the known table; the text is unchanged.',
    'select a from clientes',
    (el) => {
      const f: string[] = [];
      const code: string = el['code'];
      const base = tokenize(code, { language: 'sql' });
      const at = code.indexOf('clientes');
      const out = applyOverlays(
        base,
        [{ start: at, end: at + 4, modifiers: ['known'] }],
        code.length,
      );
      const parts = out.filter((t) => t.start >= at && t.end <= at + 8);
      if (parts.length !== 2)
        f.push(`${parts.length} tokens for the overlaid word, wanted 2`);
      if (!parts[0]?.modifiers.includes('known'))
        f.push('overlay modifier missing');
      if (parts[1]?.modifiers.includes('known'))
        f.push('overlay leaked outside its range');
      if (parts[1]?.category !== base.find((t) => t.start === at)?.category)
        f.push('outside part lost its category');
      const clamped = applyOverlays(
        base,
        [{ start: -5, end: 9999, modifiers: ['x'] }],
        code.length,
      );
      if (clamped.some((t) => t.start < 0 || t.end > code.length))
        f.push('overlay was not clamped');
      return f;
    },
  ),
  spec(
    'CODEV-A02-F13',
    'Automatic language detection',
    'detectLanguage picks sql or text from the content and returns text below the threshold or for very short snippets.',
    'SQL is detected with a confidence; prose and two-word snippets are plain text.',
    'select a, b from clientes where id = 1 order by a',
    (el) => {
      const f: string[] = [];
      const r = detectLanguage(el['code']);
      if (r.language === 'text' || r.confidence < 0.5)
        f.push('SQL was not detected');
      if (detectLanguage('hello world').language !== 'text')
        f.push('a short snippet was not text');
      if (
        detectLanguage('the weather today is nice and warm').language !== 'text'
      )
        f.push('prose was detected as SQL');
      if (JSON.stringify(detectLanguage(el['code'])) !== JSON.stringify(r))
        f.push('detection is not deterministic');
      return f;
    },
  ),
  spec(
    'CODEV-A02-F14',
    'SQL dialect detection',
    'Markers pick the dialect: brackets and @ for T-SQL, $1 and :: for PostgreSQL, backticks for MySQL; markers in strings are ignored.',
    'Each sample is detected; plain ANSI stays ansi; a bracket inside a string is ignored.',
    'select [a], @x from t',
    (el) => {
      const f: string[] = [];
      const want: [string, string][] = [
        [el['code'], 'tsql'],
        ['select $1::int, x from t returning id', 'postgres'],
        ['select `a` from `t` limit 1', 'mysql'],
        ["select q'[x]', :b from dual", 'plsql'],
        ['select ?1 from t', 'sqlite'],
        ['select a from t', 'ansi'],
        ["select '[a] @x' from t", 'ansi'],
      ];
      for (const [code, dialect] of want) {
        const got = detectDialect(code).dialect;
        if (got !== dialect)
          f.push(
            `${JSON.stringify(code).slice(0, 30)} gave ${got}, wanted ${dialect}`,
          );
      }
      const mixed = detectDialect('select [a], `b`, @x from t');
      if (!(mixed.confidence < 1))
        f.push('conflicting markers did not lower the confidence');
      return f;
    },
  ),
  spec(
    'CODEV-A02-F16',
    'Markdown fence info-string mapping',
    'A fence info string maps to a language and dialect; unknown names become text and keep the original name; title and line ranges are returned.',
    'postgresql maps to the PostgreSQL language; fortran is unknown; title and {3-5} are read.',
    'select 1',
    () => {
      const f: string[] = [];
      const a = parseFenceInfo('PostgreSQL {3-5} title="q.sql"');
      if (a.language !== 'plpgsql' || !a.known)
        f.push('PostgreSQL did not map');
      if (a.title !== 'q.sql' || a.lines !== '3-5')
        f.push('title or lines missing');
      const b = parseFenceInfo('fortran');
      if (b.language !== 'text' || b.known || b.original !== 'fortran')
        f.push('unknown name was not kept');
      if (parseFenceInfo('').language !== 'text')
        f.push('empty info is not text');
      if (parseFenceInfo('mssql').dialect !== 'tsql')
        f.push('mssql did not map to tsql');
      return f;
    },
  ),
  spec(
    'CODEV-A01-F06',
    'Dedent and blank-line trimming',
    'dedent removes the common indentation and trim-blank-lines drops blank lines at both ends.',
    'The sample is shown without its template indentation and without the first and last blank lines.',
    '\n\n        select a\n          from t\n        where b = 1\n\n',
    async (el) => {
      const f: string[] = [];
      el['dedent'] = true;
      el['trimBlankLines'] = true;
      await tick(el);
      if (textOf(el) !== 'select a\n  from t\nwhere b = 1')
        f.push(`got ${JSON.stringify(textOf(el))}`);
      if (dedent('  a\n    b') !== 'a\n  b') f.push('dedent helper');
      if (trimBlankLines('\n\na\n\n') !== 'a') f.push('trim helper');
      el['dedent'] = false;
      el['trimBlankLines'] = false;
      await tick(el);
      if (!textOf(el).includes('        select a'))
        f.push('turning it off did not restore the text');
      return f;
    },
  ),
  spec(
    'CODEV-A24-F04',
    'Line diff in the core package',
    'diffLines compares two texts by longest common subsequence and returns same, added and removed lines.',
    'Two changed lines give one removed and one added line; unchanged lines are same.',
    'select a\nfrom t\nwhere x = 1',
    () => {
      const f: string[] = [];
      const d = diffLines(
        'select a\nfrom t\nwhere x = 1',
        'select a, b\nfrom t\nwhere x = 1',
      );
      const kinds = d.map((l) => l.kind).join(',');
      if (kinds !== 'removed,added,same,same') f.push(`kinds ${kinds}`);
      if (d[0]?.oldLine !== 1 || d[0]?.newLine !== null) f.push('line numbers');
      if (diffLines('', '').length !== 0) f.push('empty diff');
      return f;
    },
  ),
  spec(
    'CODEV-A24-F05',
    'Token-level changes',
    'diffTokens marks which tokens of a changed line were added or removed.',
    'Only the added column and the removed condition are marked.',
    'select a from t where x = 1',
    () => {
      const f: string[] = [];
      const d = diffTokens('select a from t where x = 1', 'select a, b from t');
      const added = d
        .filter((t) => t.kind === 'added')
        .map((t) => t.text)
        .join(' ');
      const removed = d
        .filter((t) => t.kind === 'removed')
        .map((t) => t.text)
        .join(' ');
      if (added !== ', b') f.push(`added ${added}`);
      if (removed !== 'where x = 1') f.push(`removed ${removed}`);
      return f;
    },
  ),
  spec(
    'CODEV-A24-F06',
    'Ignore whitespace, case and formatting',
    'The diff can ignore whitespace and case, so reformatting alone shows no change.',
    'A reindented and upper-cased copy shows no difference when the options are on.',
    'select a from t',
    () => {
      const f: string[] = [];
      const a = 'select a\n  from t';
      const b = 'SELECT   a\nFROM t';
      if (diffLines(a, b).every((l) => l.kind === 'same'))
        f.push('strict diff found no change');
      if (
        !diffLines(a, b, { ignoreWhitespace: true, ignoreCase: true }).every(
          (l) => l.kind === 'same',
        )
      )
        f.push('options did not ignore the change');
      return f;
    },
  ),
  spec(
    'CODEV-A12-F08',
    'Invisible and confusable characters',
    'Bidi controls, zero-width characters and Cyrillic letters inside Latin words are listed and drawn visibly.',
    'The viewer draws the hidden characters as visible markers and the scanner lists them with their code points.',
    'select ‮evil, ​x, аdmin from users',
    (el) => {
      const f: string[] = [];
      const kinds = findSuspicious(el['code']).map((s) => s.kind);
      for (const k of ['bidi', 'zero-width', 'confusable'])
        if (!kinds.includes(k as 'bidi')) f.push(`${k} not found`);
      const marks = el.shadowRoot!.querySelectorAll('.ctl');
      if (marks.length < 2) f.push('hidden characters are not drawn visibly');
      return f;
    },
  ),
  spec(
    'CODEV-A12-F09',
    'Control characters and ANSI escape sequences',
    'Control characters and ANSI escapes are drawn as visible markers, never interpreted; a helper strips them for copying.',
    'The escape is drawn as a marker with its code point; stripInvisible removes the sequence.',
    'select \u001b[31mred\u001b[0m, \u0007bell from t',
    (el) => {
      const f: string[] = [];
      const marks = [
        ...el.shadowRoot!.querySelectorAll<HTMLElement>('.ctl'),
      ].map((m) => m.dataset['code']);
      if (!marks.includes('U+001B')) f.push('escape is not marked');
      if (!marks.includes('U+0007')) f.push('bell is not marked');
      if (stripInvisible('a\u001b[31mb\u001b[0m') !== 'ab')
        f.push('ANSI was not stripped');
      return f;
    },
  ),
  spec(
    'CODEV-A13-F15',
    'Unicode: graphemes, emoji and wide characters',
    'Columns are counted in user-perceived characters and wide characters count as two display columns.',
    'The family emoji is one grapheme; a CJK character is two columns wide; the text is drawn unchanged.',
    "select '\u{1F468}‍\u{1F469}‍\u{1F467}', '日本語', 'é' from t",
    (el) => {
      const f: string[] = [];
      if (graphemes('\u{1F468}‍\u{1F469}‍\u{1F467}').length !== 1)
        f.push('family emoji is not one grapheme');
      if (graphemes('é').length !== 1) f.push('combining mark split');
      if (displayWidth('日本語') !== 6) f.push('wide characters');
      if (displayWidth('abc') !== 3) f.push('narrow characters');
      if (!textOf(el).includes('日本語')) f.push('text not drawn');
      return f;
    },
  ),
  spec(
    'CODEV-A19-F07',
    'Server rendering with declarative shadow DOM',
    'renderStaticHtml returns the highlighted lines as escaped text inside a declarative shadow root; it produces no inline styles and no script.',
    'The string holds token spans and the escaped hostile text; nothing from the source becomes an element.',
    "select '<script>alert(1)</script>' from t",
    (el) => {
      const f: string[] = [];
      const html = renderStaticHtml(el['code'], {
        language: 'sql',
        lineNumbers: true,
      });
      if (!html.includes('<template shadowrootmode="open">'))
        f.push('no declarative shadow root');
      if (html.includes('<script')) f.push('a script element was produced');
      if (!html.includes('&lt;script&gt;')) f.push('text was not escaped');
      if (!html.includes('class="t-keyword-dml"')) f.push('no token spans');
      if (/style=/.test(html)) f.push('inline style produced');
      return f;
    },
  ),
  spec(
    'CODEV-A17-F19',
    'sqlguardllm verdict markers',
    'A verdict computed elsewhere is mapped to markers; the viewer never says the SQL is safe and a missing verdict shows nothing.',
    'Each reason becomes a marker; null and an empty verdict give none.',
    'select * from t; drop table t',
    async (el) => {
      const f: string[] = [];
      const diags = verdictDiagnostics({
        allowed: false,
        reasons: [
          {
            code: 'multiple-statements',
            message: 'More than one statement.',
            line: 1,
            column: 18,
          },
        ],
      });
      el['diagnostics'] = diags;
      await tick(el);
      if (el['allDiagnostics'].length !== 1) f.push('marker missing');
      if (diags[0]?.severity !== 'error') f.push('severity');
      if (
        verdictDiagnostics(null).length ||
        verdictDiagnostics({ allowed: true }).length
      )
        f.push('markers without reasons');
      return f;
    },
  ),
  spec(
    'CODEV-A17-F18',
    'Schema-aware checks',
    'With a schema from the host, unknown tables and columns get warnings; without it no such check runs.',
    'edad and pedidos2 are reported as unknown; known names are not.',
    'select c.nombre, c.edad from clientes c join pedidos2 p on p.id = c.id',
    async (el) => {
      const f: string[] = [];
      const schema = { clientes: ['id', 'nombre'], pedidos: ['id'] };
      const diags = schemaDiagnostics(el['code'], schema);
      const codes = diags.map((d) => d.code);
      if (!codes.includes('schema-unknown-column'))
        f.push('unknown column not reported');
      if (!codes.includes('schema-unknown-table'))
        f.push('unknown table not reported');
      if (
        diags.some(
          (d) =>
            el['code']
              .split('\n')[0]!
              .slice(d.column - 1, (d.endColumn ?? 0) - 1) === 'nombre',
        )
      )
        f.push('known column reported');
      el['diagnostics'] = diags;
      await tick(el);
      if (el['allDiagnostics'].length < 2) f.push('markers not drawn');
      return f;
    },
  ),
  spec(
    'CODEV-A15-F10',
    'Copy as a Markdown fenced block',
    'The copy text can be a Markdown fence whose fence is longer than any backtick run inside the code.',
    'The fenced text starts with the language and uses a longer fence when the code holds backticks.',
    'select `a` from `t`',
    (el) => {
      const f: string[] = [];
      const md = toMarkdownFence(el['code'], 'mysql');
      if (!md.startsWith('```mysql\n') || !md.endsWith('\n```'))
        f.push('fence shape');
      if (!toMarkdownFence('x ```` y', 'sql').startsWith('`````sql'))
        f.push('fence not lengthened');
      if (
        el['copyText']?.('markdown') !== undefined &&
        !String(el['copyText']('markdown')).startsWith('```')
      )
        f.push('element copy');
      return f;
    },
    { language: 'mysql' },
  ),
];
