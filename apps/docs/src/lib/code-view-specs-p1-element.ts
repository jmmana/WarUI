/** P1 specs for the viewer element: rendering core, header actions, line features and streaming. */
import {
  textOf,
  tick,
  lineNodes,
  type CodeViewEl,
  type CodeViewSpec,
} from './code-view-specs.js';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const root = (el: CodeViewEl) => el.shadowRoot!;
const q = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) =>
  root(el).querySelector<T>(sel);
const qa = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) => [
  ...root(el).querySelectorAll<T>(sel),
];
const sample =
  "select c.nombre, sum(v.total) as total\nfrom clientes c\njoin ventas v on v.cliente_id = c.id\nwhere v.fecha >= '2026-01-01'\ngroup by c.nombre\norder by total desc";
const many = (n: number) =>
  Array.from(
    { length: n },
    (_, i) => `select ${i + 1} as n${i + 1} from t;`,
  ).join('\n');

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

export const elementSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A01-F02',
    'Declarative source from light DOM text or a template',
    'A text/plain script or template child supplies the code; the code property wins and clearing it restores the child.',
    'The child text is drawn literally; the property replaces it and removing the property brings the child back.',
    '',
    async (el) => {
      const f: string[] = [];
      const script = document.createElement('script');
      script.setAttribute('type', 'text/plain');
      script.textContent = "select '<b>literal</b>' from t";
      (el as unknown as HTMLElement).appendChild(script);
      await wait(5);
      await tick(el);
      if (textOf(el) !== "select '<b>literal</b>' from t")
        f.push(`child text not drawn: ${textOf(el)}`);
      if (q(el, '.code b')) f.push('child markup became an element');
      script.textContent = 'select 2';
      await wait(5);
      await tick(el);
      if (textOf(el) !== 'select 2') f.push('child change was not picked up');
      el['code'] = 'select 3';
      await tick(el);
      if (textOf(el) !== 'select 3') f.push('code property does not win');
      el['code'] = '';
      await tick(el);
      if (textOf(el) !== 'select 2')
        f.push('clearing code does not restore the child');
      script.remove();
      return f;
    },
  ),
  spec(
    'CODEV-A01-F05',
    'Tabs and indentation display',
    'tab-size sets the tab width and tabs stay tab characters in the text.',
    'The tab is kept as a character and the tab-size custom property follows the attribute.',
    'select\n\ta,\n\t\tb\nfrom t',
    async (el) => {
      const f: string[] = [];
      if (!textOf(el).includes('\ta,')) f.push('tab was replaced');
      el['tabSize'] = 8;
      await tick(el);
      if (
        (el as unknown as HTMLElement).style.getPropertyValue(
          '--war-code-view-tab-size',
        ) !== '8'
      )
        f.push('tab size not applied');
      el['tabSize'] = 99;
      await tick(el);
      if (
        (el as unknown as HTMLElement).style.getPropertyValue(
          '--war-code-view-tab-size',
        ) === '99'
      )
        f.push('out of range size applied');
      return f;
    },
  ),
  spec(
    'CODEV-A01-F07',
    'Empty, whitespace-only and placeholder states',
    'An empty or whitespace-only code shows a placeholder message instead of blank lines.',
    'The placeholder is announced as a status; real code replaces it.',
    '',
    async (el) => {
      const f: string[] = [];
      if (!q(el, '.empty')) f.push('no placeholder for empty code');
      el['placeholder'] = 'Waiting for the query';
      await tick(el);
      if (q(el, '.empty')?.textContent?.trim() !== 'Waiting for the query')
        f.push('custom placeholder');
      if (q(el, '.empty')?.getAttribute('role') !== 'status')
        f.push('placeholder is not a status');
      el['code'] = '   \n  ';
      await tick(el);
      if (!q(el, '.empty')) f.push('no placeholder for whitespace only');
      el['code'] = 'select 1';
      await tick(el);
      if (q(el, '.empty')) f.push('placeholder stayed after code arrived');
      return f;
    },
  ),
  spec(
    'CODEV-A01-F11',
    'Inline code variant',
    'inline shows the code inside running text without header, gutter or scroll region.',
    'No header and no region role; the text is still the code.',
    'select 1 from t',
    async (el) => {
      const f: string[] = [];
      if (!(el as unknown as HTMLElement).hasAttribute('inline'))
        f.push('inline attribute not reflected');
      if (q(el, '.header')) f.push('header drawn');
      if (q(el, '.scroller')?.getAttribute('role'))
        f.push('region role on inline');
      if (textOf(el) !== 'select 1 from t') f.push('text changed');
      return f;
    },
    { inline: true },
  ),
  spec(
    'CODEV-A01-F12',
    'Imperative API',
    'setCode, clear, getText, getLines and getLine read and replace the text without touching attributes.',
    'The methods return what is drawn.',
    sample,
    async (el) => {
      const f: string[] = [];
      if (el['getLines']().length !== 6) f.push('getLines');
      if (el['getLine'](2) !== 'from clientes c') f.push('getLine');
      el['setCode']('select 1\nfrom t');
      await tick(el);
      if (
        el['getText']() !== 'select 1\nfrom t' ||
        textOf(el) !== 'select 1\nfrom t'
      )
        f.push('setCode');
      el['clear']();
      await tick(el);
      if (el['getText']() !== '') f.push('clear');
      return f;
    },
  ),
  spec(
    'CODEV-A02-F15',
    'Detection confidence and override event',
    'language="auto" detects the language and fires a cancelable event with the confidence; cancelling keeps the previous language.',
    'The event carries language, dialect and a confidence between 0 and 1; preventDefault keeps plain text.',
    '',
    async (el) => {
      const f: string[] = [];
      let seen:
        { language: string; dialect: string; confidence: number } | undefined;
      let n = 0;
      el.addEventListener('war-code-view-language-detect', (e) => {
        n++;
        seen = (e as CustomEvent).detail;
      });
      el['code'] = '';
      el['language'] = 'auto';
      el['code'] = 'select [a], @x from t where id = 1 order by a';
      await tick(el);
      if (n !== 1) f.push(`${n} events, wanted 1`);
      if (!seen || seen.confidence < 0 || seen.confidence > 1)
        f.push('confidence out of range');
      if (seen?.dialect !== 'tsql') f.push('dialect was not detected');
      if (!q(el, '.t-keyword-dml')) f.push('detected language was not applied');
      el.addEventListener('war-code-view-language-detect', (e) =>
        e.preventDefault(),
      );
      el['code'] = 'select 1 from other where x = 2';
      await tick(el);
      if (n !== 2) f.push('second detection did not fire');
      el['language'] = 'sql';
      el['code'] = 'select 3';
      await tick(el);
      if (n !== 2) f.push('event fired for an explicit language');
      return f;
    },
    { language: 'auto' },
    'auto',
  ),
  spec(
    'CODEV-A18-F07',
    'Language detection while streaming',
    'While streaming nothing is detected; the language is chosen once when the stream ends.',
    'Plain text during the stream; SQL highlighting after it ends.',
    '',
    async (el) => {
      const f: string[] = [];
      let n = 0;
      el.addEventListener('war-code-view-language-detect', () => n++);
      el['streaming'] = true;
      el['append']('select a, b from clientes ');
      el['append']('where id = 1 order by a');
      el['flush']();
      await tick(el);
      if (n !== 0) f.push('detected mid-stream');
      if (q(el, '.t-keyword-dml')) f.push('highlighted before detection');
      el['endStream']();
      await tick(el);
      if (n !== 1) f.push(`${n} detections after the end, wanted 1`);
      if (!q(el, '.t-keyword-dml')) f.push('not highlighted after the end');
      return f;
    },
    { language: 'auto' },
    'auto',
  ),
  spec(
    'CODEV-A15-F02',
    'Label, file name and caption',
    'file-name shows in the header, caption under the code and label names the region.',
    'The header shows the file name, the caption is text and the region has the label as accessible name.',
    sample,
    async (el) => {
      const f: string[] = [];
      if (q(el, '.file-name')?.textContent !== 'informe.sql')
        f.push('file name');
      if (q(el, '.caption')?.textContent?.trim() !== 'Ventas por cliente')
        f.push('caption');
      if (
        q(el, '.scroller')?.getAttribute('aria-label') !==
        'Consulta del informe'
      )
        f.push('label');
      el['caption'] = '<b>x</b>';
      await tick(el);
      if (q(el, '.caption b')) f.push('caption parsed as markup');
      return f;
    },
    {
      fileName: 'informe.sql',
      caption: 'Ventas por cliente',
      label: 'Consulta del informe',
    },
  ),
  spec(
    'CODEV-A15-F06',
    'Cancelable copy event and transform',
    'copyTransform changes the text before it is copied and the copy event can be cancelled.',
    'The transform adds a header line; a cancelled event writes nothing.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      let detail: { text: string } | undefined;
      const writes: string[] = [];
      const nav = (
        el.ownerDocument.defaultView as unknown as {
          navigator: { clipboard?: unknown };
        }
      ).navigator;
      const clip = {
        writeText: (t: string) => (writes.push(t), Promise.resolve()),
      };
      Object.defineProperty(nav, 'clipboard', {
        value: clip,
        configurable: true,
      });
      el.addEventListener(
        'war-code-view-copy',
        (e) => (detail = (e as CustomEvent).detail),
        { once: true },
      );
      await el['copy']();
      if (detail?.text !== '-- generated\nselect 1')
        f.push(`event text ${JSON.stringify(detail?.text)}`);
      if (writes[0] !== '-- generated\nselect 1')
        f.push('transform not written');
      const stop = (e: Event) => e.preventDefault();
      el.addEventListener('war-code-view-copy', stop);
      const ok = await el['copy']();
      el.removeEventListener('war-code-view-copy', stop);
      if (ok || writes.length !== 1) f.push('cancel did not stop the copy');
      return f;
    },
    { copyTransform: (t: string) => `-- generated\n${t}` },
  ),
  spec(
    'CODEV-A15-F09',
    'Download as a file',
    'download() offers the text as a file named from file-name, with a cancelable event and unsafe characters replaced.',
    'The event reports the file name and the text.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      let detail: { filename: string; text: string } | undefined;
      el.addEventListener(
        'war-code-view-download',
        (e) => (detail = (e as CustomEvent).detail),
        { once: true },
      );
      const name = el['download']();
      if (name !== 'a_b.sql' || detail?.filename !== 'a_b.sql')
        f.push(`file name ${name}`);
      if (detail?.text !== 'select 1') f.push('text');
      if (!q(el, '.download-button, [part~="download-button"]'))
        f.push('no download button');
      el.addEventListener('war-code-view-download', (e) => e.preventDefault());
      if (el['download']() !== null) f.push('cancel ignored');
      return f;
    },
    { downloadable: true, fileName: 'a/b' },
  ),
  spec(
    'CODEV-A15-F13',
    'Print styles',
    'The print stylesheet hides the buttons and lets long lines wrap so nothing is cut off on paper.',
    'The component styles contain a print block that hides the controls and wraps the text.',
    sample,
    (el) => {
      const ctor = el.constructor as unknown as { styles: unknown };
      const css = JSON.stringify(
        ([] as unknown[])
          .concat(ctor.styles)
          .map((s) => (s as { cssText?: string }).cssText ?? ''),
      );
      const f: string[] = [];
      if (!css.includes('@media print')) f.push('no print block');
      if (!/@media print[^]*overflow-wrap/.test(css))
        f.push('print does not wrap lines');
      return f;
    },
  ),
  spec(
    'CODEV-A15-F14',
    'Explain slot and action',
    'The explain button asks the host to explain a statement and the explain slot holds the answer.',
    'The event carries the statement; the slot accepts host content.',
    'select 1; select 2 from t',
    async (el) => {
      const f: string[] = [];
      const seen: { index: number; text: string }[] = [];
      el.addEventListener('war-code-view-explain', (e) =>
        seen.push((e as CustomEvent).detail),
      );
      q(el, '[part~="explain-button"]')?.click();
      if (seen[0]?.text !== 'select 1;')
        f.push(`first statement ${JSON.stringify(seen[0]?.text)}`);
      el['explainStatement'](1);
      if (seen[1]?.text !== 'select 2 from t') f.push('second statement');
      if (!q(el, 'slot[name="explain"]')) f.push('no explain slot');
      return f;
    },
    { explainable: true },
  ),
  spec(
    'CODEV-A15-F15',
    'Custom actions and overflow menu',
    'actions adds host buttons; the first two are inline and the rest go in a More actions menu.',
    'Clicking an action fires an event with its id and the text.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      const ids: string[] = [];
      el.addEventListener('war-code-view-action', (e) =>
        ids.push((e as CustomEvent).detail.id),
      );
      qa(el, '[data-action]').forEach((b) => b.click());
      if (ids.join() !== 'run,save,share') f.push(`ids ${ids.join()}`);
      if (qa(el, '.more-actions [data-action]').length !== 1)
        f.push('overflow menu');
      return f;
    },
    {
      actions: [
        { id: 'run', label: 'Run' },
        { id: 'save', label: 'Save' },
        { id: 'share', label: 'Share' },
      ],
    },
  ),
  spec(
    'CODEV-A16-F02',
    'Start line offset',
    'start-line makes the line numbers begin at another number, as for a snippet cut from a file.',
    'Numbers start at 40; diagnostics still point at the shown line.',
    'select a\nfrom t\nwhere',
    async (el) => {
      const f: string[] = [];
      const nums = qa(el, '.ln').map((n) => n.textContent);
      if (nums.join() !== '40,41,42') f.push(`numbers ${nums.join()}`);
      el['startLine'] = 1;
      await tick(el);
      if (qa(el, '.ln')[0]?.textContent !== '1') f.push('reset to 1');
      return f;
    },
    { startLine: 40, lineNumbers: true },
  ),
  spec(
    'CODEV-A16-F04',
    'Line marks: focus, added, removed and warning',
    'lineMarks colours and flags lines; focus dims the other lines.',
    'Marked lines carry data-mark and the base flags focus mode.',
    sample,
    async (el) => {
      const f: string[] = [];
      const mark = (n: number) => lineNodes(el)[n - 1]?.dataset['mark'];
      if (mark(2) !== 'added' || mark(3) !== 'added') f.push('added');
      if (mark(5) !== 'removed') f.push('removed');
      if (mark(1)) f.push('unmarked line has a mark');
      el['lineMarks'] = 'focus:4';
      await tick(el);
      if (mark(4) !== 'focus' || !q(el, '.base')?.hasAttribute('data-focus'))
        f.push('focus');
      el['lineMarks'] = { warning: [6] };
      await tick(el);
      if (mark(6) !== 'warning') f.push('object form');
      return f;
    },
    { lineMarks: 'added:2-3 removed:5' },
  ),
  spec(
    'CODEV-A16-F07',
    'Horizontal scroll with overflow hints',
    'The scroller flags which sides have more content so the theme can draw a hint.',
    'The attributes follow the scroll position when the layout provides sizes.',
    'select aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb from t',
    async (el) => {
      const f: string[] = [];
      const sc = q(el, '.scroller')!;
      const define = (k: string, v: number) =>
        Object.defineProperty(sc, k, {
          value: v,
          configurable: true,
          writable: true,
        });
      define('scrollWidth', 800);
      define('clientWidth', 200);
      define('scrollLeft', 0);
      sc.dispatchEvent(new Event('scroll'));
      if (
        sc.hasAttribute('data-overflow-start') ||
        !sc.hasAttribute('data-overflow-end')
      )
        f.push('at the start');
      define('scrollLeft', 300);
      sc.dispatchEvent(new Event('scroll'));
      if (
        !sc.hasAttribute('data-overflow-start') ||
        !sc.hasAttribute('data-overflow-end')
      )
        f.push('in the middle');
      define('scrollLeft', 600);
      sc.dispatchEvent(new Event('scroll'));
      if (
        !sc.hasAttribute('data-overflow-start') ||
        sc.hasAttribute('data-overflow-end')
      )
        f.push('at the end');
      return f;
    },
  ),
  spec(
    'CODEV-A16-F08',
    'Collapse long blocks',
    'collapse-after shows the first lines and a button to show the rest; the button reports its state.',
    'Collapsed it shows 3 lines and the count of hidden ones; expanded it shows all.',
    many(10),
    async (el) => {
      const f: string[] = [];
      if (lineNodes(el).length !== 3) f.push('not collapsed');
      const b = q(el, '.collapse button')!;
      if (
        b.getAttribute('aria-expanded') !== 'false' ||
        !b.textContent?.includes('7')
      )
        f.push('button text or state');
      b.click();
      await tick(el);
      if (lineNodes(el).length !== 10) f.push('not expanded');
      if (q(el, '.collapse button')!.getAttribute('aria-expanded') !== 'true')
        f.push('state after expanding');
      return f;
    },
    { collapseAfter: 3 },
  ),
  spec(
    'CODEV-A16-F10',
    'Maximum height with sticky header',
    'max-height limits the code area while the header stays outside the scrolling region.',
    'The header is not inside the scroller and the height limit is a CSS length.',
    many(30),
    async (el) => {
      const f: string[] = [];
      if (q(el, '.scroller .header')) f.push('header scrolls');
      if (
        (el as unknown as HTMLElement).style.getPropertyValue(
          '--war-code-view-max-height',
        ) !== '10rem'
      )
        f.push('limit not applied');
      el['maxHeight'] = 'calc(1px)';
      await tick(el);
      if (
        (el as unknown as HTMLElement).style.getPropertyValue(
          '--war-code-view-max-height',
        )
      )
        f.push('unsafe value accepted');
      return f;
    },
    { maxHeight: '10rem' },
  ),
  spec(
    'CODEV-A16-F11',
    'Scroll to line and reveal range',
    'scrollToLine brings a line into view and revealRange highlights a range for a moment.',
    'The lines are highlighted and the first one is scrolled to.',
    many(60),
    async (el) => {
      const f: string[] = [];
      let scrolled = 0;
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
        value() {
          scrolled++;
        },
        configurable: true,
        writable: true,
      });
      if (!(await el['scrollToLine'](40))) f.push('scrollToLine failed');
      if (!scrolled) f.push('did not scroll');
      await el['revealRange'](10, 12);
      await tick(el);
      const lit = lineNodes(el)
        .filter((l) => l.hasAttribute('data-highlight'))
        .map((l) => l.dataset['line']);
      if (lit.join() !== '10,11,12') f.push(`highlighted ${lit.join()}`);
      if ((await el['scrollToLine'](9999)) !== true)
        f.push('out of range line');
      return f;
    },
  ),
  spec(
    'CODEV-A17-F04',
    'Gutter icons',
    'Each marked line shows an icon in the gutter for its worst severity; the icon is not the only signal.',
    'Error, warning and note lines carry their severity on the marker and in the problem text.',
    "select id,\nfrom t where x = 'a",
    async (el) => {
      const f: string[] = [];
      await el['revalidate']();
      await tick(el);
      const sev = qa(el, '.mark[data-severity]').map(
        (m) => m.dataset['severity'],
      );
      if (!sev.includes('error')) f.push('no error icon');
      if (qa(el, '.mark[data-severity]')[0]?.getAttribute('title') === null)
        f.push('icon without text');
      if (q(el, '.gutter')?.getAttribute('aria-hidden') !== 'true')
        f.push('gutter is not hidden from assistive technology');
      return f;
    },
    { lineNumbers: true },
  ),
  spec(
    'CODEV-A17-F07',
    'Keyboard navigation between problems',
    'F8 and Alt+Arrow move through the problems and announce each.',
    'Each key press focuses the next or previous problem line, wrapping at the ends.',
    "select a,\nfrom t\nwhere b = 'x",
    async (el) => {
      const f: string[] = [];
      await el['revalidate']();
      await tick(el);
      const count = el['allDiagnostics'].length;
      if (count < 2) return [`only ${count} problems`];
      const sc = q(el, '.scroller')!;
      const key = (init: KeyboardEventInit) =>
        sc.dispatchEvent(
          new KeyboardEvent('keydown', {
            bubbles: true,
            cancelable: true,
            ...init,
          }),
        );
      key({ key: 'F8' });
      await tick(el);
      const first = qa(el, '.line[data-current]')
        .map((l) => l.dataset['line'])
        .join();
      key({ key: 'F8' });
      await tick(el);
      const second = qa(el, '.line[data-current]')
        .map((l) => l.dataset['line'])
        .join();
      if (
        first === second &&
        count > 1 &&
        el['allDiagnostics'][0].line !== el['allDiagnostics'][1].line
      )
        f.push('F8 did not advance');
      key({ key: 'ArrowUp', altKey: true });
      await tick(el);
      if (
        qa(el, '.line[data-current]')
          .map((l) => l.dataset['line'])
          .join() !== first
      )
        f.push('Alt+ArrowUp did not go back');
      key({ key: 'F8', shiftKey: true });
      return f;
    },
  ),
  spec(
    'CODEV-A17-F12',
    'Dialect-specific SQL checks',
    'Constructs from another dialect, such as TOP in PostgreSQL or LIMIT in T-SQL, get a warning that names the dialect.',
    'The warning appears for the wrong dialect and disappears when the dialect matches.',
    'select top 5 id from t limit 3',
    async (el) => {
      const f: string[] = [];
      await el['revalidate']();
      const codes = () =>
        el['allDiagnostics'].map((d: { code?: string }) => d.code);
      if (!codes().includes('dialect-top')) f.push('TOP not reported in mysql');
      el['language'] = 'tsql';
      await tick(el);
      await el['revalidate']();
      if (codes().includes('dialect-top')) f.push('TOP reported in tsql');
      if (!codes().includes('dialect-limit'))
        f.push('LIMIT not reported in tsql');
      return f;
    },
    {},
    'mysql',
  ),
  spec(
    'CODEV-A17-F20',
    'validateOnChange with debounce',
    'Changes are validated once after the delay, not on every keystroke; turning it off stops automatic checks.',
    'Several quick changes run one validation.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      let n = 0;
      el.addEventListener('war-code-view-diagnostics-change', () => n++);
      el['code'] = 'select ,';
      await tick(el);
      el['code'] = 'select , a';
      await tick(el);
      el['code'] = 'select , a, ';
      await tick(el);
      if (n !== 0) f.push('validated before the delay');
      await wait(80);
      await tick(el);
      if (!el['allDiagnostics'].length) f.push('no validation after the delay');
      el['validateOnChange'] = false;
      el['code'] = 'select 1';
      await wait(80);
      if (!el['allDiagnostics'].length) f.push('validated although it is off');
      return f;
    },
    { validateDelay: 30 },
  ),
];
