/** P2 specs for SQL: search options, extra diagnostics, diff, copy and annotation features. */
import {
  contrastRatio,
  convertTextMateTheme,
  mapPrismType,
  mapTextMateScope,
  migrationEquivalents,
  dynamicSqlRule,
  embeddedOverlays,
  tokenize,
  tryFormatSql,
} from '../../../../packages/core/src/code-view/index.js';
import { registerWarCodeView } from '../../../../packages/components/src/components/code-view/war-code-view.js';
import {
  textOf,
  tick,
  type CodeViewEl,
  type CodeViewSpec,
} from './code-view-specs.js';

const root = (el: CodeViewEl) => el.shadowRoot!;
const q = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) =>
  root(el).querySelector<T>(sel);
const qa = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) => [
  ...root(el).querySelectorAll<T>(sel),
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
void textOf;
void wait;
void q;
void qa;

const spec = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  code: string,
  check: CodeViewSpec['check'],
  props: Record<string, unknown> = {},
  language = 'sql',
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior,
  code,
  language,
  props,
  check,
});

const statusSql =
  "SELECT status FROM orders -- status check\nWHERE note = 'status' AND status = 1\nORDER BY status";

const cssOf = (el: CodeViewEl): string =>
  JSON.stringify(
    ([] as unknown[])
      .concat((el.constructor as unknown as { styles: unknown }).styles)
      .map((st) => (st as { cssText?: string }).cssText ?? ''),
  );
const longOld = Array.from({ length: 30 }, (_, i) => `select ${i} from t;`);
const longNew = [...longOld];
longNew[3] = 'select 3 as changed from t;';
longNew[25] = 'select 25 as other from t;';

export const diffSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A24-F03',
    'Side-by-side layout',
    '`diff-layout="split"` shows both sides in aligned columns: removed lines on the left with a filler on the right, added lines the other way round. Below a container width of 36rem the layout falls back to inline through a container query.',
    'Rows keep both columns; the narrow fallback is part of the styles.',
    'select a, b\nfrom t\nwhere x = 1',
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = 'select a\nfrom t\nwhere x = 1';
      await tick(el);
      const code = q(el, '.code')!;
      if (code.getAttribute('data-layout') !== 'split') f.push('not split');
      const rows = qa(el, '.line');
      const added = rows.find((r) => r.dataset['diff'] === 'added');
      const removed = rows.find((r) => r.dataset['diff'] === 'removed');
      if (!added?.querySelector('.empty-side')) f.push('no filler on added');
      if (!removed?.querySelector('.empty-side'))
        f.push('no filler on removed');
      const same = rows.find((r) => r.dataset['diff'] === 'same')!;
      if (same.querySelectorAll('.text').length !== 2)
        f.push('same row misses a side');
      if (!cssOf(el).includes('@container (max-width: 36rem)'))
        f.push('no narrow fallback');
      if (q(el, '.scroller')?.getAttribute('data-diff-layout') !== 'split')
        f.push('no container marker');
      return f;
    },
    { diffLayout: 'split' },
  ),
  spec(
    'CODEV-A24-F07',
    'Collapse unchanged regions',
    '`diff-context` collapses unchanged runs longer than the context into a "Show N unchanged lines" button; the full text stays available to search and copy.',
    'Two changes in 30 lines leave only the lines around them; expanding a run shows its lines.',
    longNew.join('\n'),
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = longOld.join('\n');
      await tick(el);
      const gaps = qa<HTMLButtonElement>(el, '.diff-gap button');
      if (gaps.length !== 2) f.push(`gaps ${gaps.length}`);
      const shown = qa(el, '.line').length;
      if (shown >= 30) f.push(`${shown} rows shown`);
      if (!gaps[0]?.textContent?.match(/\d+ unchanged/))
        f.push('no count in the button');
      if (el['find']('select 10 ') !== 1) f.push('search lost hidden text');
      if (!(el['getText']() as string).includes('select 10 from t'))
        f.push('text lost');
      gaps[0]!.click();
      await tick(el);
      if (qa(el, '.diff-gap').length !== 1) f.push('expand did not remove gap');
      if (qa(el, '.line').length <= shown) f.push('expand showed no lines');
      return f;
    },
    { diffContext: 2 },
  ),
  spec(
    'CODEV-A24-F08',
    'Change navigation and summary',
    'The header shows `+added -removed`; `nextChange()` and `previousChange()` move between changes, wrap around and open a collapsed run that hides the change. F7 and Shift+F7 do the same.',
    'The summary matches the diff and navigation cycles through the changes.',
    longNew.join('\n'),
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = longOld.join('\n');
      await tick(el);
      const sum = q(el, '.diff-summary')?.textContent?.trim();
      if (sum !== '+2 -2') f.push(`summary ${sum}`);
      const s = el['diffSummary'];
      if (s?.added !== 2 || s.removed !== 2) f.push('summary getter');
      const seq: number[] = [];
      for (let i = 0; i < 3; i++) {
        if (!el['nextChange']()) f.push('nextChange false');
        await tick(el);
        seq.push(el['currentChange']);
      }
      if (seq.join() !== '1,2,1') f.push(`order ${seq.join()}`);
      if (!qa(el, '.line').some((n) => n.textContent?.includes('as changed')))
        f.push('first change hidden');
      el['nextChange']();
      await tick(el);
      if (!qa(el, '.line').some((n) => n.textContent?.includes('as other')))
        f.push('second change not revealed');
      if (!el['previousChange']() || el['currentChange'] !== 1)
        f.push('previous');
      q(el, '.scroller')!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'F7',
          bubbles: true,
          cancelable: true,
        }),
      );
      if (el['currentChange'] !== 2) f.push('F7');
      return f;
    },
    { diffContext: 1 },
  ),
  spec(
    'CODEV-A24-F09',
    'Formatter diff',
    '`showFormatDiff()` (or the `format-diff` attribute) shows the original against the formatted text and a badge that says whether the tokens are the same apart from spacing and letter case. It does nothing outside SQL.',
    'Only spacing and case change; the badge says so.',
    'select a,b from t where x=1',
    async (el) => {
      const f: string[] = [];
      if (!el['showFormatDiff']()) f.push('not available for sql');
      await tick(el);
      if (!qa(el, '.line[data-diff]').length) f.push('no diff rows');
      if (el['formatDiffTokensUnchanged'] !== true) f.push('tokens differ');
      if (!q(el, '.diff-badge')?.textContent?.includes('unchanged'))
        f.push('no badge');
      if (el['copyText']('before') !== el['code']) f.push('before text');
      if (!/SELECT/.test(el['getText']() as string)) f.push('not formatted');
      el['language'] = 'text';
      await tick(el);
      if (el['showFormatDiff']() !== false) f.push('text must refuse');
      return f;
    },
  ),
  spec(
    'CODEV-A24-F11',
    'Copy before or after',
    '`copy-source` accepts `before` and `after`: the copied text is exactly the original or the shown text, without diff markers or line numbers. `war-code-view-copy` reports the side.',
    'Each side copies exactly; the event names it.',
    'select a, b\nfrom t',
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = 'select a\nfrom t';
      await tick(el);
      if (el['copyText']('before') !== 'select a\nfrom t') f.push('before');
      if (el['copyText']('after') !== 'select a, b\nfrom t') f.push('after');
      if (/^[+-]|\d\s/.test(el['copyText']('after'))) f.push('markers');
      const seen: string[] = [];
      el.addEventListener('war-code-view-copy', (e) => {
        seen.push((e as CustomEvent).detail.source);
        e.preventDefault();
      });
      el['copySource'] = 'before';
      await el['copy']();
      el['copySource'] = 'after';
      await el['copy']();
      if (seen.join() !== 'before,after') f.push(`events ${seen.join()}`);
      return f;
    },
    { lineNumbers: true },
  ),
];

const alias =
  "SELECT v.total, c.nombre\nFROM ventas v\nJOIN clientes c ON c.id = v.cliente_id\nWHERE v.fecha > 'v' -- v";

export const annotationSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A22-F07',
    'Line widgets',
    '`lineWidgets` puts host content (text or a node the host created) under a line, for example an estimated row count under the JOIN. Widgets are not part of the code text: copy, search and line numbers ignore them.',
    'The widget sits under its line; the copied text and the search count do not change.',
    'SELECT a\nFROM t\nJOIN u ON u.id = t.id',
    async (el) => {
      const f: string[] = [];
      const node = document.createElement('em');
      node.textContent = 'host node';
      el['lineWidgets'] = [
        { line: 3, content: 'Estimated rows: 120' },
        { line: 1, content: node },
        { line: 9, content: 'outside' },
      ];
      await tick(el);
      const w = qa(el, '.line-widget');
      if (w.length !== 2) f.push(`widgets ${w.length}`);
      const third = q(el, '.line[data-line="3"]')!;
      if (
        third.nextElementSibling?.textContent?.trim() !== 'Estimated rows: 120'
      )
        f.push('not under line 3');
      if (!w[0]?.querySelector('em')) f.push('node not placed');
      if (el['copyText']('visible') !== el['code']) f.push('copy changed');
      if (el['find']('Estimated') !== 0) f.push('search sees the widget');
      if (qa(el, '.line').length !== 3) f.push('widget counted as a line');
      el['lineWidgets'] = [
        { line: 2, content: '<img src=x onerror=alert(1)>' },
      ];
      await tick(el);
      if (q(el, '.line-widget img')) f.push('text parsed as html');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A22-F08',
    'Inlay hints',
    '`inlayHints` draws host hints (such as a column type) inline, small and dimmed. They come from CSS content, so they are never in the text, the selection, the copy or the search, and they are hidden from screen readers unless `announce-inlay-hints` is set. `show-inlay-hints` turns them off without re-tokenizing.',
    'Hints appear between the tokens, never enter the code text and toggle off.',
    'SELECT fecha, total FROM ventas',
    async (el) => {
      const f: string[] = [];
      el['inlayHints'] = [
        { line: 1, column: 14, label: ': date' },
        { line: 1, column: 21, label: ': money' },
      ];
      await tick(el);
      const hints = qa(el, '.inlay');
      if (hints.length !== 2) f.push(`hints ${hints.length}`);
      if (hints[0]?.getAttribute('data-hint') !== ': date') f.push('label');
      if (hints.some((h) => h.textContent !== '')) f.push('hint has text');
      if (hints.some((h) => h.getAttribute('aria-hidden') !== 'true'))
        f.push('not hidden from assistive technology');
      if (textOf(el) !== el['code']) f.push('hint changed the text');
      if (el['find'](': date') !== 0) f.push('search found a hint');
      const rev = el['getTokens']().length;
      el['showInlayHints'] = false;
      await tick(el);
      if (qa(el, '.inlay').length) f.push('toggle off');
      if (el['getTokens']().length !== rev) f.push('re-tokenized');
      el['showInlayHints'] = true;
      el['announceInlayHints'] = true;
      await tick(el);
      if (q(el, '.inlay')?.getAttribute('role') !== 'img') f.push('announce');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A22-F09',
    'Occurrence highlighting',
    'With `occurrence-highlight`, hovering or focusing an identifier or alias marks every use of the same name (compared without quotes and letter case) with an outline and an underline. Strings and comments are skipped. The match is by name; it does not resolve scopes.',
    'All uses of `v` are marked; the string and the comment are not.',
    alias,
    async (el) => {
      const f: string[] = [];
      const n = el['highlightOccurrences']('v');
      await tick(el);
      const marks = qa(el, 'mark.m-occ');
      if (n !== 4 || marks.length !== 4)
        f.push(`marks ${marks.length} of ${n}`);
      if (marks.some((m) => m.textContent !== 'v')) f.push('wrong text marked');
      if (marks.some((m) => m.closest('.t-string, .t-comment')))
        f.push('string or comment marked');
      if (!cssOf(el).includes('text-decoration:underline'))
        f.push('no non-colour cue');
      const tok = qa(el, '.t-identifier').find((t) => t.textContent === 'c')!;
      tok.dispatchEvent(new Event('mouseover', { bubbles: true }));
      await tick(el);
      if (qa(el, 'mark.m-occ').some((m) => m.textContent !== 'c'))
        f.push('hover did not switch');
      if (el['highlightOccurrences'](null) !== 0) f.push('clear');
      await tick(el);
      if (qa(el, 'mark.m-occ').length) f.push('marks left');
      return f;
    },
    { occurrenceHighlight: true },
  ),
  spec(
    'CODEV-A22-F10',
    'Numbered callouts',
    '`callouts` marks lines with numbered buttons at the line end and lists the explanations under the code in the same order. A marker focuses its legend item and the legend button goes back. The numbers are drawn by CSS and are not copied.',
    'Numbers follow the line order, match the legend and move focus both ways.',
    'SELECT a\nFROM t\nWHERE x = 1\nORDER BY a',
    async (el) => {
      const f: string[] = [];
      el['callouts'] = [
        { line: 4, label: 'Sort' },
        { line: 1, label: 'Columns' },
        { line: 3, label: 'Filter' },
      ];
      await tick(el);
      const markers = qa(el, '.callout-marker');
      if (markers.map((m) => m.dataset['n']).join() !== '1,2,3')
        f.push('marker numbers');
      const legend = qa(el, '.callout-legend li').map(
        (l) => l.querySelector('.callout-text')?.textContent,
      );
      if (legend.join() !== 'Columns,Filter,Sort') f.push(`legend ${legend}`);
      if (markers[0]?.closest('.line')?.getAttribute('data-line') !== '1')
        f.push('marker on wrong line');
      if (el['copyText']('visible') !== el['code']) f.push('copy changed');
      if (textOf(el) !== el['code']) f.push('markers in the text');
      markers[1]!.click();
      if (root(el).activeElement?.id !== 'cl-2') f.push('no focus on legend');
      q<HTMLButtonElement>(el, '#cl-2 .callout-back')!.click();
      if (root(el).activeElement?.id !== 'co-2') f.push('no focus back');
      return f;
    },
  ),
];

const dialectSpec = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  code: string,
  language: string,
  expects: CodeViewSpec['expects'],
  check?: CodeViewSpec['check'],
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior,
  code,
  language,
  expects,
  ...(check ? { check } : {}),
});

export const dialectSpecs: CodeViewSpec[] = [
  dialectSpec(
    'CODEV-A21-F04',
    'MySQL strings, escapes and charset introducers',
    'In MySQL, backslash escapes stay inside the string, double-quoted text is a string and a charset introducer such as `_utf8mb4` belongs to the string that follows it. The `mysql-ansi` language treats double quotes as identifiers (ANSI_QUOTES).',
    'Each literal is one string token; with `mysql-ansi` the double-quoted text becomes a quoted identifier.',
    `SELECT _utf8mb4'texto', 'it\\'s', "dq" FROM t`,
    'mysql',
    [
      ["_utf8mb4'texto'", 'string', 'introducer'],
      ["'it\\'s'", 'string'],
      ['"dq"', 'string'],
    ],
    () => {
      const f: string[] = [];
      const t = tokenize('SELECT "dq" FROM t', { language: 'mysql-ansi' });
      if (!t.some((k) => k.category === 'identifier-quoted'))
        f.push('ansi quotes');
      return f;
    },
  ),
  dialectSpec(
    'CODEV-A21-F05',
    'MySQL JSON operators and functions',
    'The `->` and `->>` operators and the JSON functions (JSON_EXTRACT, JSON_TABLE, JSON_ARRAYAGG) are recognised in MySQL; the path stays a string and COLUMNS and PATH are keywords.',
    'Operators and built-in functions get their categories.',
    "SELECT d->>'$.a', d->'$.b', JSON_TABLE(d, '$[*]' COLUMNS (a INT PATH '$.a')), JSON_ARRAYAGG(x) FROM t",
    'mysql',
    [
      ['->>', 'operator'],
      ['->', 'operator'],
      ["'$.a'", 'string'],
      ['JSON_TABLE', 'function', 'builtin'],
      ['JSON_ARRAYAGG', 'function', 'builtin'],
      ['COLUMNS', 'keyword'],
      ['PATH', 'keyword'],
    ],
  ),
  dialectSpec(
    'CODEV-A21-F08',
    'SQLite PRAGMA, ATTACH and type affinity',
    'PRAGMA names and values, ATTACH and DETACH, the table options WITHOUT ROWID and STRICT, and the affinity type names are recognised.',
    'The pragma name is a keyword, its value a constant, the options carry `table-option`.',
    "PRAGMA journal_mode = WAL;\nATTACH DATABASE 'x.db' AS x;\nCREATE TABLE t (a INTEGER, b TEXT) STRICT, WITHOUT ROWID;",
    'sqlite',
    [
      ['PRAGMA', 'keyword-control'],
      ['journal_mode', 'keyword', 'pragma'],
      ['WAL', 'constant', 'pragma-value'],
      ['ATTACH', 'keyword-control'],
      ['STRICT', 'keyword-ddl', 'table-option'],
      ['ROWID', 'keyword-ddl', 'table-option'],
      ['INTEGER', 'type'],
      ['TEXT', 'type'],
    ],
  ),
  dialectSpec(
    'CODEV-A21-F12',
    'PL/SQL attributes, cursors and sequences',
    '`%TYPE`, `%ROWTYPE`, `%FOUND` and similar attributes are one token; the cursor name in a CURSOR declaration is marked as a declaration; `seq.NEXTVAL` and BULK COLLECT / FORALL are recognised.',
    'Attributes, the cursor declaration, the sequence pseudo-column and the bulk keywords get their own categories.',
    'DECLARE\n  v t.col%TYPE;\n  CURSOR c IS SELECT 1 FROM dual;\nBEGIN\n  FETCH c BULK COLLECT INTO r;\n  IF c%FOUND THEN NULL; END IF;\n  FORALL i IN 1 .. 3 INSERT INTO t VALUES (s.NEXTVAL);\nEND;',
    'plsql',
    [
      ['%TYPE', 'keyword', 'attribute'],
      ['%FOUND', 'keyword', 'attribute'],
      ['c', 'identifier', 'declaration'],
      ['NEXTVAL', 'keyword', 'sequence'],
      ['BULK', 'keyword-control'],
      ['COLLECT', 'keyword-control'],
      ['FORALL', 'keyword-control'],
    ],
  ),
  dialectSpec(
    'CODEV-A21-F13',
    'Oracle-specific SQL',
    'CONNECT BY, START WITH, PRIOR and NOCYCLE are keywords, `(+)` is one operator token and ROWNUM and DUAL are marked as built-ins.',
    'Hierarchical keywords, the outer-join operator and the built-ins get their categories.',
    'SELECT e.name FROM emp e, dept d WHERE e.d = d.id(+) AND ROWNUM < 3 START WITH mgr IS NULL CONNECT BY NOCYCLE PRIOR id = mgr;\nSELECT 1 FROM dual;',
    'plsql',
    [
      ['(+)', 'operator', 'outer-join'],
      ['CONNECT', 'keyword-dml'],
      ['NOCYCLE', 'keyword-dml'],
      ['PRIOR', 'keyword-dml'],
      ['START', 'keyword-dml'],
      ['ROWNUM', 'identifier', 'builtin'],
      ['dual', 'identifier', 'builtin'],
    ],
  ),
  dialectSpec(
    'CODEV-A06-F13',
    'psql meta-commands',
    'A backslash command at the start of a line (`\\d`, `\\copy`, `\\i`) runs to the end of the line as a `meta` token and is not reported by the built-in checker. A backslash elsewhere is not a meta-command.',
    'Meta-lines are styled as meta and raise no problems.',
    "\\d users\nSELECT 1;\n\\copy t to 'x.csv'",
    'plpgsql',
    [
      ['\\d users', 'keyword-control', 'meta'],
      ["\\copy t to 'x.csv'", 'keyword-control', 'meta'],
    ],
    (el) => {
      const f: string[] = [];
      const d = el['allDiagnostics'] as readonly { line: number }[];
      if (d.some((x) => x.line === 1 || x.line === 3))
        f.push('meta line reported');
      const t = tokenize('SELECT 1 \\ 2', { language: 'plpgsql' });
      if (t.some((k) => k.modifiers.includes('meta'))) f.push('mid-line meta');
      return f;
    },
  ),
];

export const viewSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A11-F14',
    'Formatter ignore regions',
    'Lines `-- warfmt:off` and `-- warfmt:on` (also as `/* warfmt:off */` blocks) mark a region the formatter keeps exactly as written, markers and whitespace included. The rest of the script is formatted.',
    'The aligned VALUES block stays as typed; the statements around it are formatted.',
    "select a,b from t where x=1;\n-- warfmt:off\ninsert into t values (1,   'a'),\n                     (22,  'bb');\n-- warfmt:on\nselect c from u where y=2",
    (el) => {
      const f: string[] = [];
      const r = tryFormatSql(el['code'] as string);
      const keep =
        "-- warfmt:off\ninsert into t values (1,   'a'),\n                     (22,  'bb');\n-- warfmt:on";
      if (!r.text.includes(keep)) f.push('ignored region changed');
      if (!/SELECT\s+a,/.test(r.text)) f.push('rest not formatted');
      if (!/SELECT\s+c/.test(r.text)) f.push('tail not formatted');
      if (!r.ok) f.push('not ok');
      const open = tryFormatSql('select 1;\n/* warfmt:off */\nselect   2;');
      if (!open.text.endsWith('/* warfmt:off */\nselect   2;'))
        f.push('unclosed region');
      const plain = tryFormatSql('select 1 -- warfmt:off');
      if (plain.text.includes('\n-- warfmt:off\n')) f.push('inline marker');
      return f;
    },
    { formatted: true },
  ),
  spec(
    'CODEV-A01-F10',
    'Monospace font stack and ligatures',
    'The font comes from `--war-code-view-font-family`, falling back to the WarUI monospace token. Ligatures are off unless `--war-code-view-font-ligatures` says otherwise, so `!=` and `<=` keep their shape.',
    'The styles read both tokens and ligatures default to none.',
    'SELECT a FROM t WHERE a <= 1 AND b != 2',
    (el) => {
      const f: string[] = [];
      const css = cssOf(el);
      if (!css.includes('--war-code-view-font-family')) f.push('font token');
      if (!css.includes('--war-font-family-mono')) f.push('theme mono token');
      if (
        !/font-variant-ligatures:\s*var\(\s*--war-code-view-font-ligatures,\s*none/.test(
          css.replace(/\\n/g, ' '),
        )
      )
        f.push('ligatures default');
      return f;
    },
  ),
  spec(
    'CODEV-A01-F14',
    'Visible whitespace',
    '`show-whitespace` draws spaces, tabs and line ends as faint marks through CSS only. The text keeps its real characters, so copy, selection and search see the original whitespace.',
    'Marks appear for spaces and tabs; the text and the copy are unchanged.',
    'SELECT\ta  ,b \nFROM t',
    (el) => {
      const f: string[] = [];
      if (!q(el, '.code')?.hasAttribute('data-ws')) f.push('no marker');
      if (!qa(el, '.ws-space').length) f.push('no space marks');
      if (qa(el, '.ws-tab').length !== 1) f.push('tab marks');
      if (textOf(el) !== el['code']) f.push('text changed');
      if (el['copyText']('visible') !== el['code']) f.push('copy changed');
      if (!cssOf(el).includes('--war-code-view-whitespace-color'))
        f.push('colour token');
      return f;
    },
    { showWhitespace: true },
  ),
  spec(
    'CODEV-A18-F06',
    'Streaming caret',
    '`streaming-caret` shows a caret after the last line while text is arriving. It is a CSS pseudo-element, never text, and it disappears when the stream ends. `motion="none"` hides it; reduced motion makes it static.',
    'The caret sits on the last line during the stream and is gone afterwards.',
    '',
    async (el) => {
      const f: string[] = [];
      el['append']('SELECT 1\nFROM t');
      el['flush']();
      await tick(el);
      const last = qa(el, '.line').pop();
      if (!last?.hasAttribute('data-caret')) f.push('no caret while streaming');
      if (textOf(el) !== 'SELECT 1\nFROM t') f.push('caret in the text');
      el['motion'] = 'none';
      await tick(el);
      if (q(el, '[data-caret]')) f.push('motion none');
      el['motion'] = 'auto';
      el['endStream']();
      await tick(el);
      if (q(el, '[data-caret]')) f.push('caret after the end');
      if (!cssOf(el).includes('prefers-reduced-motion'))
        f.push('reduced motion');
      return f;
    },
    { streaming: true, streamingCaret: true },
  ),
  spec(
    'CODEV-A15-F08',
    'Copy a line or range from the gutter',
    'With `line-select`, clicking a line number selects the line and Shift+click extends the range. `copy({lines: [a, b]})` and the Copy lines button copy exactly those lines. `war-code-view-line-click` reports each click.',
    'Selecting lines 2 to 3 copies exactly those two lines.',
    'SELECT a\nFROM t\nWHERE x = 1\nORDER BY a',
    async (el) => {
      const f: string[] = [];
      const events: Array<Record<string, unknown>> = [];
      el.addEventListener('war-code-view-line-click', (e) =>
        events.push((e as CustomEvent).detail),
      );
      const gutter = (n: number) => q(el, `.line[data-line="${n}"] .gutter`)!;
      gutter(2).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await tick(el);
      if (el['selectedLines']?.join() !== '2,2') f.push('single select');
      gutter(3).dispatchEvent(
        new MouseEvent('click', { bubbles: true, shiftKey: true }),
      );
      await tick(el);
      if (el['selectedLines']?.join() !== '2,3') f.push('range select');
      if (qa(el, '.line[data-selected]').length !== 2) f.push('marks');
      if (events.length !== 2 || events[1]?.['shift'] !== true)
        f.push('events');
      const seen: string[] = [];
      el.addEventListener('war-code-view-copy', (e) => {
        seen.push((e as CustomEvent).detail.text);
        e.preventDefault();
      });
      await el['copySelectedLines']();
      if (seen[0] !== 'FROM t\nWHERE x = 1') f.push(`copied ${seen[0]}`);
      await el['copy']({ lines: [4, 9] });
      if (seen[1] !== 'ORDER BY a') f.push('range clamp');
      if (!q(el, '.sel-bar button')) f.push('no copy button');
      return f;
    },
    { lineSelect: true, lineNumbers: true },
  ),
  spec(
    'CODEV-A03-F18',
    'Category legend and token inspector',
    '`inspect` shows the category and modifiers of the token under the pointer or focus and lists the categories present in the code, drawn in the active theme. It is for theme authors and contributors.',
    'Hovering a token names its category; the legend lists the categories used.',
    'SELECT a FROM t',
    async (el) => {
      const f: string[] = [];
      const t = qa(el, '.t-identifier').find((n) => n.textContent === 't')!;
      t.dispatchEvent(new Event('mouseover', { bubbles: true }));
      await tick(el);
      const text = q(el, '.inspector')?.textContent?.trim() ?? '';
      if (!text.startsWith('identifier') || !text.includes('table'))
        f.push(`inspector "${text}"`);
      const legend = qa(el, '.legend li').map((n) => n.textContent?.trim());
      if (!legend.includes('keyword-dml') || !legend.includes('identifier'))
        f.push(`legend ${legend}`);
      if (!q(el, '.inspector')?.getAttribute('role')) f.push('no role');
      return f;
    },
    { inspect: true },
  ),
];

const dyn =
  "EXEC sp_executesql N'SELECT id FROM t WHERE a = ''x'' AND b = 1';\nSELECT 'SELECT 1' AS note";

export const embeddedSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A02-F12',
    'Embedded languages',
    'With `embeddedLanguages`, code inside chosen string literals is highlighted as another language. It is off by default, the outer token stays a string for copy, search and validation, the inner tokens are an overlay with the `meta` modifier, and doubled quotes of the host string are honoured.',
    'Inner tokens appear only with the option on and never leave the string.',
    dyn,
    async (el) => {
      const f: string[] = [];
      if (qa(el, '.t-keyword-dml').some((n) => n.textContent === 'FROM'))
        f.push('embedded by default');
      el['embeddedLanguages'] = [
        { language: 'tsql', after: /sp_executesql\s+$/i },
      ];
      await tick(el);
      const dml = qa(el, '.t-keyword-dml').map((n) => n.textContent);
      if (!dml.includes('SELECT') || !dml.includes('FROM'))
        f.push(`inner keywords ${dml}`);
      if (textOf(el) !== el['code']) f.push('text changed');
      if (!qa(el, '.t-string').some((n) => n.textContent === "'SELECT 1'"))
        f.push('unrelated string was embedded');
      const ov = embeddedOverlays(
        el['code'] as string,
        { language: 'tsql' },
        el['embeddedLanguages'],
      );
      const code = el['code'] as string;
      const open = code.indexOf("N'") + 2;
      const close = code.indexOf("1';") + 1;
      if (ov.some((o) => o.start < open || o.end > close))
        f.push('overlay outside the string');
      if (!ov.every((o) => o.modifiers?.includes('meta'))) f.push('no meta');
      if (!ov.some((o) => code.slice(o.start, o.end).includes("''x")))
        f.push('doubled quotes not mapped');
      return f;
    },
    { language: 'tsql' },
    'tsql',
  ),
  spec(
    'CODEV-A05-F13',
    'Dynamic SQL strings',
    "The built-in `dynamicSqlRule` highlights the SQL inside `sp_executesql N'...'` and `EXEC('...')` through the embedded-language overlay. The string stays a string for copy, search and checks.",
    'Inner SQL is highlighted only with the rule set.',
    "EXEC('SELECT a FROM t');\nEXEC sp_executesql N'UPDATE t SET a = 1';\nPRINT 'SELECT not embedded'",
    async (el) => {
      const f: string[] = [];
      if (qa(el, '.t-keyword-dml').some((n) => n.textContent === 'SELECT'))
        f.push('on by default');
      el['embeddedLanguages'] = [dynamicSqlRule];
      await tick(el);
      const dml = qa(el, '.t-keyword-dml').map((n) => n.textContent);
      if (!dml.includes('SELECT') || !dml.includes('UPDATE'))
        f.push(`dynamic keywords ${dml}`);
      if (dml.filter((x) => x === 'SELECT').length !== 1)
        f.push('PRINT string was embedded');
      if (el['find']('SELECT a') !== 1) f.push('search lost the string text');
      el['embeddedLanguages'] = [];
      await tick(el);
      if (qa(el, '.t-keyword-dml').some((n) => n.textContent === 'UPDATE'))
        f.push('off did not remove');
      return f;
    },
    { searchable: true },
    'tsql',
  ),
];

export const adapterSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A02-F08',
    'Shiki and Prism adapter recipes',
    '`mapTextMateScope(scope)` and `mapPrismType(type)` map Shiki/TextMate scopes and Prism token types to WarCodeView categories; anything unknown becomes `text`. A host passes the result through the `highlighter` property. The adapters import neither library.',
    'Documented scopes and types map to categories; unknown ones are plain.',
    'SELECT 1 -- note',
    () => {
      const f: string[] = [];
      const scopes: Array<[string, string]> = [
        ['comment.line.double-dash.sql', 'comment'],
        ['string.quoted.single.sql', 'string'],
        ['constant.numeric.sql', 'number'],
        ['keyword.other.DML.sql', 'keyword-dml'],
        ['keyword.operator.comparison.sql', 'operator'],
        ['support.function.aggregate.sql', 'function-aggregate'],
        ['storage.type.sql', 'type'],
        ['something.unknown', 'text'],
      ];
      for (const [scope, cat] of scopes)
        if (mapTextMateScope(scope) !== cat)
          f.push(`${scope} -> ${mapTextMateScope(scope)}`);
      if (mapPrismType('keyword') !== 'keyword') f.push('prism keyword');
      if (mapPrismType('class-name') !== 'type') f.push('prism class-name');
      if (mapPrismType('nope') !== 'text') f.push('prism unknown');
      return f;
    },
  ),
  spec(
    'CODEV-A13-F07',
    'Import of VS Code and Shiki themes',
    '`convertTextMateTheme(json)` turns a VS Code or Shiki theme object into category colours, the list of scopes it could not map and a contrast report against the editor background. It is meant for build time on a local file and never fetches anything.',
    'Mapped colours, unmapped scopes and low-contrast categories are reported.',
    'SELECT 1',
    () => {
      const f: string[] = [];
      const r = convertTextMateTheme({
        colors: { 'editor.background': '#ffffff' },
        tokenColors: [
          { scope: 'comment', settings: { foreground: '#999999' } },
          {
            scope: ['string', 'constant.numeric'],
            settings: { foreground: '#0b5d1e' },
          },
          { scope: 'markup.heading', settings: { foreground: '#123456' } },
        ],
      });
      if (r.theme.colors.string !== '#0b5d1e') f.push('string colour');
      if (r.theme.colors.number !== '#0b5d1e') f.push('number colour');
      if (!r.unmapped.includes('markup.heading')) f.push('unmapped list');
      if (!r.lowContrast.includes('comment'))
        f.push('low contrast not flagged');
      if (r.lowContrast.includes('string')) f.push('string flagged');
      if (contrastRatio('#000000', '#ffffff') !== 21) f.push('ratio');
      if (convertTextMateTheme(null).unmapped.length) f.push('null input');
      return f;
    },
  ),
  spec(
    'CODEV-A26-F09',
    'Recipe: Shiki or Prism through the highlighter hook',
    'The recipe turns the output of an external highlighter into tokens and gives them to `highlighter`. The output is converted to tokens, never inserted as HTML, and the colours come from WarCodeView tokens.',
    'A Prism-style token stream renders as categories; markup in the stream stays text.',
    'SELECT <b>1</b> FROM t',
    async (el) => {
      const f: string[] = [];
      const stream = [
        { type: 'keyword', content: 'SELECT' },
        { type: '', content: ' <b>1</b> ' },
        { type: 'keyword', content: 'FROM' },
        { type: '', content: ' t' },
      ];
      el['highlighter'] = (text: string) => {
        const out: { start: number; end: number; category: string }[] = [];
        let at = 0;
        for (const part of stream) {
          const end = at + part.content.length;
          if (part.type)
            out.push({ start: at, end, category: mapPrismType(part.type) });
          at = end;
        }
        return at === text.length ? out : null;
      };
      await tick(el);
      const kw = qa(el, '.t-keyword').map((n) => n.textContent);
      if (kw.join() !== 'SELECT,FROM') f.push(`keywords ${kw}`);
      if (q(el, 'b')) f.push('markup became an element');
      if (textOf(el) !== el['code']) f.push('text changed');
      return f;
    },
  ),
  spec(
    'CODEV-A26-F11',
    'Migration guides',
    '`migrationEquivalents` lists, for highlight.js, Prism and react-syntax-highlighter, which option maps to which WarCodeView property and which features have no equivalent (HTML output, render props, inline style objects). The differences that matter: tokens instead of HTML, theme tokens, and no `innerHTML`, so strict CSP and Trusted Types are not an issue.',
    'Each guide has equivalents and a list of what is missing.',
    'SELECT 1',
    () => {
      const f: string[] = [];
      for (const [name, guide] of Object.entries(migrationEquivalents)) {
        if (!Object.keys(guide.equivalents).length)
          f.push(`${name} equivalents`);
        if (!guide.noEquivalent.length) f.push(`${name} gaps`);
      }
      if (
        migrationEquivalents['react-syntax-highlighter'].equivalents[
          'showLineNumbers'
        ] !== 'lineNumbers'
      )
        f.push('showLineNumbers');
      return f;
    },
  ),
];

export const a11ySpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A03-F15',
    'Bracket pair colourisation and matching',
    '`bracket-colors` colours round and square brackets by nesting depth (four colours, then they cycle) and hovering or focusing a bracket outlines its pair. Brackets without a pair are underlined. Brackets in strings and comments are ignored.',
    'Depth classes cycle, the pair is outlined and unmatched brackets are marked.',
    "SELECT ((a + (b * (c - (d)))))\nFROM t WHERE x IN (1, 2) AND y = '(' -- )\nAND z = 1)",
    async (el) => {
      const f: string[] = [];
      const br = qa(el, '.br');
      const depths = br
        .slice(0, 5)
        .map((n) => n.className.match(/br-(\d)/)![1]);
      if (depths.slice(0, 5).join() !== '0,1,2,3,0') f.push(`depths ${depths}`);
      const invalid = qa(el, '.br-invalid');
      if (invalid.length !== 1 || invalid[0]!.textContent !== ')')
        f.push(`invalid ${invalid.length}`);
      if (br.some((n) => n.closest('.t-string, .t-comment')))
        f.push('string bracket');
      const first = br[0]!;
      first.dispatchEvent(new Event('mouseover', { bubbles: true }));
      await tick(el);
      const active = qa(el, '[data-br-active]');
      if (active.length !== 2) f.push(`active ${active.length}`);
      if (active[1]?.textContent !== ')') f.push('pair is not the closer');
      first.dispatchEvent(new Event('focusin', { bubbles: true }));
      await tick(el);
      if (textOf(el) !== el['code']) f.push('text changed');
      return f;
    },
    { bracketColors: true },
  ),
  spec(
    'CODEV-A15-F11',
    'Copy as highlighted HTML',
    '`copy-source="html"` writes `text/html` and `text/plain` to the clipboard. All text in the markup is escaped, the colours are read from the tokens as rendered, and the markup is only a string for the clipboard: no DOM node is made from it.',
    'The markup escapes hostile text; the plain text is unchanged.',
    "SELECT '<img src=x onerror=alert(1)>' AS a, 1 & 2 FROM t",
    async (el) => {
      const f: string[] = [];
      const markup = el['highlightedHtml']() as string;
      if (/<img/i.test(markup)) f.push('raw tag in markup');
      if (!markup.includes('&lt;img src=x onerror=alert(1)&gt;'))
        f.push('not escaped');
      if (!markup.includes('1 &amp; 2')) f.push('ampersand');
      if (!markup.startsWith('<pre><code>')) f.push('wrapper');
      if (qa(el, 'pre, code').length) f.push('markup in the page');
      const seen: Array<{ text: string; source: string }> = [];
      el.addEventListener('war-code-view-copy', (e) => {
        seen.push((e as CustomEvent).detail);
        e.preventDefault();
      });
      await el['copy']();
      if (seen[0]?.source !== 'html') f.push('source');
      if (seen[0]?.text !== el['code']) f.push('plain text changed');
      return f;
    },
    { copySource: 'html' },
  ),
  spec(
    'CODEV-A14-F12',
    'Line-by-line reading mode',
    '`reading="lines"` turns the body into a list: every line is a list item named "Line n: text", the arrow keys, Home and End move between lines and Ctrl+G opens a go-to-line field. Switching the mode keeps the current line. Off by default.',
    'Lines have numbered names, keys move the focus and the position survives a mode change.',
    'SELECT a\nFROM t\nWHERE x = 1\nORDER BY a',
    async (el) => {
      const f: string[] = [];
      const key = (k: string, extra: KeyboardEventInit = {}) =>
        q(el, '.scroller')!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: k,
            bubbles: true,
            cancelable: true,
            ...extra,
          }),
        );
      if (q(el, '.code')?.getAttribute('role') !== 'list')
        f.push('no list role');
      const names = qa(el, '.line').map((n) => n.getAttribute('aria-label'));
      if (names[1] !== 'Line 2: FROM t') f.push(`name ${names[1]}`);
      key('ArrowDown');
      key('ArrowDown');
      await wait(5);
      await tick(el);
      if (el['_cur'] !== 3) f.push(`arrows ${el['_cur']}`);
      key('End');
      await tick(el);
      if (el['_cur'] !== 4) f.push('End');
      key('Home');
      await tick(el);
      if (el['_cur'] !== 1) f.push('Home');
      key('g', { ctrlKey: true });
      await tick(el);
      if (!q(el, '.goto-input')?.getAttribute('aria-label'))
        f.push('no go-to field');
      const input = q<HTMLInputElement>(el, '.goto-input')!;
      input.value = '3';
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      await tick(el);
      if (el['_cur'] !== 3) f.push('go to line');
      el['reading'] = 'continuous';
      await tick(el);
      if (q(el, '.code')?.getAttribute('role')) f.push('mode not removed');
      if (el['_cur'] !== 3) f.push('position lost');
      return f;
    },
    { reading: 'lines' },
  ),
  spec(
    'CODEV-A19-F12',
    'Coexistence and scoped registration',
    '`registerWarCodeView(registry?)` skips a second definition with a warning that names both versions instead of throwing. A scoped registry can be passed so two versions live in different shadow roots.',
    'A second definition is skipped with a warning and no exception.',
    'SELECT 1',
    () => {
      const f: string[] = [];
      const defs = new Map<string, unknown>();
      const registry = {
        get: (n: string) => defs.get(n) as CustomElementConstructor | undefined,
        define: (n: string, c: CustomElementConstructor) => void defs.set(n, c),
      };
      class Other extends HTMLElement {
        static version = 'other-bundle 9';
      }
      const warnings: string[] = [];
      const warn = console.warn;
      console.warn = (m: string) => void warnings.push(String(m));
      try {
        const a = registerWarCodeView(registry);
        if (!a.defined) f.push('first definition');
        const b = registerWarCodeView(registry, Other);
        if (!b.skipped || b.defined) f.push('second not skipped');
        const same = registerWarCodeView(registry);
        if (same.skipped) f.push('same class warned');
      } catch {
        f.push('threw');
      } finally {
        console.warn = warn;
      }
      if (warnings.length !== 1) f.push(`warnings ${warnings.length}`);
      if (
        !/other-bundle 9/.test(warnings[0] ?? '') ||
        !/token-contract/.test(warnings[0] ?? '')
      )
        f.push('warning does not name both versions');
      const scoped = new Map<string, unknown>();
      const r2 = registerWarCodeView(
        {
          get: (n) => scoped.get(n) as never,
          define: (n, c) => void scoped.set(n, c),
        },
        Other,
      );
      if (!r2.defined) f.push('scoped registry');
      return f;
    },
  ),
];

export const p2Specs: CodeViewSpec[] = [
  ...a11ySpecs,
  ...adapterSpecs,
  ...embeddedSpecs,
  ...viewSpecs,
  ...dialectSpecs,
  ...diffSpecs,
  ...annotationSpecs,
  spec(
    'CODEV-A23-F04',
    'Case, whole-word and regex options',
    'The find bar has toggles for match case, whole word and regular expression. An invalid expression shows a message and no matches; a search that runs out of its time budget is stopped and reported.',
    'Each option changes the count; a bad pattern reports an error instead of throwing.',
    'SELECT a FROM t JOIN u ON t.id = u.id\nleft join v on v.id = t.id\nSELECT joined FROM j',
    async (el) => {
      const f: string[] = [];
      if (el['find']('join') !== 3) f.push(`plain ${el['find']('join')}`);
      if (el['find']('JOIN', { caseSensitive: true }) !== 1) f.push('case');
      if (el['find']('\\bjoin\\b', { regex: true }) !== 2) f.push('regex');
      if (el['find']('join', { wholeWord: true }) !== 2) f.push('whole word');
      if (el['find']('(', { regex: true }) !== 0) f.push('invalid found');
      if (el['searchError'] !== 'invalid') f.push('no invalid error');
      el['openFind']();
      await tick(el);
      el['find']('(', { regex: true });
      await tick(el);
      if (!q(el, '.find-count')?.textContent?.trim())
        f.push('no message in the find bar');
      if (qa(el, '.find-option').length !== 3) f.push('toggles');
      const btn = qa<HTMLButtonElement>(el, '.find-option')[0]!;
      el['find']('JOIN');
      btn.click();
      await tick(el);
      if (btn.getAttribute('aria-pressed') !== 'true') f.push('toggle state');
      if (el['matchCount'] !== 1) f.push('toggle did not apply case');
      const slow = el['find']('x', { budgetMs: -1 });
      if (slow !== 0 || el['searchError'] !== 'slow')
        f.push('budget not applied');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F06',
    'Search in collapsed and virtualized content',
    'Search runs on the full text, not on the rendered rows, so matches in parts that are not drawn are counted and navigation brings them into view.',
    'The counter equals a plain-text count; only a window of rows is rendered.',
    Array.from({ length: 3000 }, (_, i) => `select ${i} as n${i} from t;`).join(
      '\n',
    ),
    async (el) => {
      const f: string[] = [];
      const code = el['code'] as string;
      const expected = code.split('select 2999 ').length - 1;
      if (el['find']('select 2999 ') !== expected) f.push('count differs');
      if (el['find']('from t') !== 3000) f.push('total count');
      await tick(el);
      const rendered = qa(el, '.line').length;
      if (rendered >= 3000) f.push(`rendered all ${rendered} rows`);
      el['find']('n2999');
      await wait(30);
      await tick(el);
      if (!qa(el, '.line').some((n) => n.textContent?.includes('n2999')))
        f.push('match row not rendered after navigation');
      return f;
    },
    { searchable: true, virtualize: 200 },
  ),
  spec(
    'CODEV-A23-F07',
    'Search by token category',
    'The `categories` option limits matches to tokens of the chosen categories, so a word used as a column is not mixed with the same word inside a string or a comment.',
    'Only matches inside the chosen categories count; a select in the find bar sets the filter.',
    statusSql,
    async (el) => {
      const f: string[] = [];
      const all = el['find']('status');
      const ident = el['find']('status', { categories: ['identifier'] });
      const str = el['find']('status', { categories: ['string'] });
      const com = el['find']('status', { categories: ['comment'] });
      if (str !== 1) f.push(`string ${str}`);
      if (com !== 1) f.push(`comment ${com}`);
      if (ident !== all - str - com || ident < 3)
        f.push(`identifier ${ident} of ${all}`);
      el['openFind']();
      await tick(el);
      const sel = q<HTMLSelectElement>(el, '.find-category');
      if (!sel?.getAttribute('aria-label')) f.push('select not labelled');
      if (sel) {
        el['find']('status');
        sel.value = 'string';
        sel.dispatchEvent(new Event('change'));
        await tick(el);
        if (el['matchCount'] !== 1) f.push('select did not filter');
      }
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F09',
    'Search events',
    '`war-code-view-search-change` fires with `{query, options, count, current}` whenever the search state changes, with `source` set to `api` or `ui`; changes in the same turn are merged into one event.',
    'One event per state change; closing the find bar sends an empty query.',
    'select a, b from t where a = 1',
    async (el) => {
      const f: string[] = [];
      const seen: Array<Record<string, unknown>> = [];
      el.addEventListener('war-code-view-search-change', (e) =>
        seen.push((e as CustomEvent).detail),
      );
      el['find']('a');
      el['find']('b');
      await wait(5);
      if (seen.length !== 1) f.push(`coalesced ${seen.length}`);
      if (seen[0]?.['query'] !== 'b' || seen[0]['count'] !== 1)
        f.push(`payload ${JSON.stringify(seen[0])}`);
      if (seen[0]?.['source'] !== 'api') f.push('source');
      el['openFind']();
      await tick(el);
      const input = q<HTMLInputElement>(el, '.find-input')!;
      input.value = 'from';
      input.dispatchEvent(new Event('input'));
      await wait(5);
      const last = seen[seen.length - 1]!;
      if (last['query'] !== 'from' || last['source'] !== 'ui')
        f.push('ui event');
      el['findNext']();
      await wait(5);
      if (seen[seen.length - 1]?.['current'] !== 1) f.push('current');
      el['closeFind']();
      await wait(5);
      if (seen[seen.length - 1]?.['query'] !== '') f.push('close event');
      return f;
    },
    { searchable: true },
  ),
];
