import { expect, it } from 'vitest';
import { createCellRenderers } from './cell-renderer.js';
import { createDateColumn } from './date-column.js';
import { createGrid } from './create-grid.js';
import { createNumberColumn } from './number-column.js';
import { renderGridCellText } from './renderer.js';
import { escapeHtml } from './safe-render.js';
import { createTextColumn } from './text-column.js';

const base = [
  '<script>window.__xss=1</script>',
  '<img src=x onerror=window.__xss=1>',
  '<svg onload=window.__xss=1>',
  '<svg><script>window.__xss=1</script></svg>',
  '<iframe src="javascript:window.__xss=1"></iframe>',
  '"><script>window.__xss=1</script>',
  "'><img src=x onerror=window.__xss=1>",
  '<body onload=window.__xss=1>',
  '<a href="javascript:window.__xss=1">x</a>',
  '<math><mi xlink:href="data:x,<script>window.__xss=1</script>">',
  '<details open ontoggle=window.__xss=1>',
  '<input autofocus onfocus=window.__xss=1>',
  '<video><source onerror=window.__xss=1>',
  '<style>@import "//evil";</style>',
  '<link rel=stylesheet href=//evil>',
  '<object data="javascript:window.__xss=1">',
  '<embed src="javascript:window.__xss=1">',
  '<form><button formaction="javascript:window.__xss=1">',
  '<marquee onstart=window.__xss=1>',
  '<base href="//evil/">',
  '&lt;script&gt;window.__xss=1&lt;/script&gt;',
  '&#60;img src=x onerror=window.__xss=1&#62;',
  '${window.__xss=1}',
  '{{constructor.constructor("window.__xss=1")()}}',
  '<!--<script>window.__xss=1</script>-->',
  '<![CDATA[<script>window.__xss=1</script>]]>',
  '<scr<script>ipt>window.__xss=1</scr</script>ipt>',
  '<IMG SRC=JaVaScRiPt:window.__xss=1>',
  '<img src="x" onerror="&#119;indow.__xss=1">',
  '<svg><animate onbegin=window.__xss=1 attributeName=x dur=1s>',
  '<textarea><script>window.__xss=1</script></textarea>',
  '<noscript><p title="</noscript><img src=x onerror=window.__xss=1>">',
  '<template><script>window.__xss=1</script></template>',
  '<meta http-equiv=refresh content="0;url=javascript:window.__xss=1">',
  '<select onfocus=window.__xss=1 autofocus>',
  '<audio src onloadstart=window.__xss=1>',
  '<table background="javascript:window.__xss=1">',
  'javascript:window.__xss=1',
  '\u202E<script>window.__xss=1</script>',
  '<div style="background:url(javascript:window.__xss=1)">',
];
const corpus = base.flatMap((payload) => [
  payload,
  `\u202E${payload}\u202C`,
  payload.repeat(200),
]);

type Row = { id: number; text: unknown };

it('has a corpus of at least 100 vectors', () => {
  expect(corpus.length).toBeGreaterThanOrEqual(100);
});

it('renders every payload as text in every built-in column type', () => {
  const text = createTextColumn();
  const number = createNumberColumn();
  const date = createDateColumn();
  const w = window as unknown as { __xss?: number };
  for (const payload of corpus) {
    const cell = document.createElement('div');
    text.renderCell(cell, payload);
    expect(cell.children).toHaveLength(0);
    expect(cell.textContent).toBe(payload);
    expect(cell.title).toBe(payload);
    const num = document.createElement('div');
    number.renderCell(num, payload);
    expect(num.children).toHaveLength(0);
    const dt = document.createElement('div');
    date.renderCell(dt, payload);
    expect(dt.children).toHaveLength(0);
    const plain = document.createElement('div');
    renderGridCellText(plain, payload);
    expect(plain.children).toHaveLength(0);
    expect(plain.textContent).toBe(payload);
  }
  expect(w.__xss).toBeUndefined();
});

it('renders payloads through the default cell renderer and formatters as text', () => {
  const rows: Row[] = corpus.map((text, id) => ({ id, text }));
  const api = createGrid<Row>({
    rows,
    columns: [{ id: 'text', field: 'text' }],
    getRowId: (row) => row.id,
  });
  const renderers = createCellRenderers(api, { columns: [] });
  for (const row of rows) {
    const cell = document.createElement('div');
    renderers.mount(cell, row, 'text');
    expect(cell.children).toHaveLength(0);
    expect(cell.textContent).toBe(row.text);
  }
});

it('handles object values without calling toString', () => {
  let called = false;
  const value = {
    toString() {
      called = true;
      return '<b>x</b>';
    },
  };
  const cell = document.createElement('div');
  renderGridCellText(cell, value);
  expect(called).toBe(false);
  expect(cell.children).toHaveLength(0);
  expect(escapeHtml(value)).toBe('{}');
});

it('escapes html metacharacters', () => {
  expect(escapeHtml('<img src="x" onerror=\'a\'>&`')).toBe(
    '&lt;img src=&quot;x&quot; onerror=&#39;a&#39;&gt;&amp;&#96;',
  );
  expect(escapeHtml(null)).toBe('');
  expect(escapeHtml(5)).toBe('5');
  expect(escapeHtml('\u202Eabc')).toBe('\u202Eabc');
});
