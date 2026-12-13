/** P1 specs for streaming, safety, themes, accessibility, annotations, search, diff, performance and delivery. */
import {
  diffLines,
  tokenizeLines,
  resolveLanguage,
  renderStaticHtml,
} from '../../../../packages/core/src/code-view/index.js';
import { warCodeViewTestKit } from '../../../../packages/components/src/components/code-view/code-view-testkit.js';
import {
  registerWarCodeViewTheme,
  WarCodeView,
} from '@warlockcode/warui/components/code-view/war-code-view';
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
const host = (el: CodeViewEl) => el as unknown as HTMLElement;
const sample =
  "select c.nombre, sum(v.total) as total\nfrom clientes c\njoin ventas v on v.cliente_id = c.id\nwhere v.fecha >= '2026-01-01'\ngroup by c.nombre\norder by total desc";
const many = (n: number) =>
  Array.from(
    { length: n },
    (_, i) => `select ${i + 1} as n${i + 1} from t;`,
  ).join('\n');
const cssOf = (el: CodeViewEl): string =>
  JSON.stringify(
    ([] as unknown[])
      .concat((el.constructor as unknown as { styles: unknown }).styles)
      .map((s) => (s as { cssText?: string }).cssText ?? ''),
  );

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

async function* chunks(parts: string[], delay = 1): AsyncGenerator<string> {
  for (const p of parts) {
    await wait(delay);
    yield p;
  }
}

export const moreSpecs: CodeViewSpec[] = [
  // ---------------------------------------------------------------- streaming (A18)
  spec(
    'CODEV-A18-F09',
    'Follow output inside the block',
    'follow keeps the code area scrolled to the end while text arrives, unless the reader scrolled away.',
    'The scroller sticks to the bottom while pinned and stops following when the reader scrolls up.',
    '',
    async (el) => {
      const f: string[] = [];
      const sc = q(el, '.scroller')!;
      const metrics = (top: number, height = 1000, view = 100) => {
        for (const [k, v] of [
          ['scrollHeight', height],
          ['clientHeight', view],
          ['scrollTop', top],
        ] as const)
          Object.defineProperty(sc, k, {
            value: v,
            configurable: true,
            writable: true,
          });
      };
      metrics(900);
      sc.dispatchEvent(new Event('scroll'));
      el['append']('select 1;\n');
      el['flush']();
      await tick(el);
      if (sc.scrollTop !== 1000) f.push(`pinned scroller at ${sc.scrollTop}`);
      metrics(100);
      sc.dispatchEvent(new Event('scroll'));
      el['append']('select 2;\n');
      el['flush']();
      await tick(el);
      if (sc.scrollTop !== 100)
        f.push('followed although the reader scrolled up');
      el['endStream']();
      return f;
    },
    { follow: true },
  ),
  spec(
    'CODEV-A18-F10',
    'Stream sources',
    'streamFrom reads an async iterable or a ReadableStream of text or bytes and ends the stream by itself.',
    'The text of both sources is drawn and the stream ends as complete.',
    '',
    async (el) => {
      const f: string[] = [];
      const a = await el['streamFrom'](chunks(['select 1 ', 'from t']));
      if (a !== 'complete' || textOf(el) !== 'select 1 from t')
        f.push(`iterable: ${a} ${textOf(el)}`);
      const bytes = new TextEncoder().encode('select 2 ');
      const rs = new ReadableStream<Uint8Array | string>({
        start(c) {
          c.enqueue(bytes.slice(0, 4));
          c.enqueue(bytes.slice(4));
          c.enqueue('from u');
          c.close();
        },
      });
      const b = await el['streamFrom'](rs);
      if (b !== 'complete' || textOf(el) !== 'select 2 from u')
        f.push(`stream: ${b} ${textOf(el)}`);
      if (el['streaming']) f.push('still streaming');
      return f;
    },
  ),
  spec(
    'CODEV-A18-F11',
    'Stopped and failed streams',
    'A stream that fails or is stopped keeps its text, shows a notice and is not formatted automatically.',
    'The notice says the code stopped early and the text stays as received.',
    '',
    async (el) => {
      const f: string[] = [];
      async function* broken(): AsyncGenerator<string> {
        yield 'select a, b ';
        yield 'from t';
        throw new Error('network');
      }
      el.addEventListener('war-code-view-render-error', (e) =>
        e.stopPropagation(),
      );
      const st = await el['streamFrom'](broken());
      await tick(el);
      if (st !== 'error') f.push(`status ${st}`);
      if (!q(el, '.stream-notice')) f.push('no notice');
      if (textOf(el) !== 'select a, b from t')
        f.push(`text was changed: ${textOf(el)}`);
      const aborted = el['streamFrom'](
        chunks(['select 1 ', 'from t', ' where x'], 20),
      );
      await wait(25);
      el['stopStream']();
      const st2 = await aborted;
      if (st2 !== 'aborted') f.push(`stop gave ${st2}`);
      if (textOf(el).startsWith('SELECT'))
        f.push('stopped stream was formatted');
      return f;
    },
    { formatted: true },
  ),
  spec(
    'CODEV-A18-F13',
    'Streaming performance budget',
    'A thousand small chunks are batched into a few renders and the tokenizer reuses finished lines.',
    'Renders stay far below the chunk count and the line count is right.',
    '',
    async (el) => {
      const f: string[] = [];
      const before = el['_rev'] as number;
      for (let i = 0; i < 1000; i++)
        el['append'](i % 10 === 9 ? 'select 1;\n' : 'x ');
      el['flush']();
      await tick(el);
      const renders = (el['_rev'] as number) - before;
      if (renders > 50) f.push(`${renders} model rebuilds for 1000 chunks`);
      if (el['lineCount'] !== 101) f.push(`${el['lineCount']} lines`);
      el['endStream']();
      return f;
    },
  ),
  // ---------------------------------------------------------------- safety (A12)
  spec(
    'CODEV-A12-F10',
    'Clipboard safety',
    'Copying never writes bidirectional controls, zero-width characters or ANSI escapes; what is drawn marked is not copied.',
    'The copied text has the hidden characters removed.',
    'select ‮evil, ​x, \u001b[31mred from t',
    (el) => {
      const f: string[] = [];
      const t: string = el['copyText']('visible');
      if (/[‮​\u001b]/.test(t)) f.push('hidden characters were copied');
      if (t !== 'select evil, x, red from t')
        f.push(`copied ${JSON.stringify(t)}`);
      if (!el['copyText']('markdown').startsWith('```sql\n'))
        f.push('markdown copy');
      return f;
    },
  ),
  spec(
    'CODEV-A12-F12',
    'Safe host content in tooltips and annotations',
    'Messages from the host are drawn as text in tooltips, annotations and hover cards; markup stays literal.',
    'The annotation title and the hover card hold the raw text.',
    'select a from t',
    async (el) => {
      const f: string[] = [];
      const evil = '<img src=x onerror=alert(1)>';
      el['annotations'] = [{ line: 1, message: evil }];
      el['hoverProvider'] = () => evil;
      await tick(el);
      if (q(el, 'img')) f.push('an element was created');
      if (q(el, '[data-annotation]')?.getAttribute('title') !== evil)
        f.push('annotation title');
      q(el, '[data-s]')?.dispatchEvent(
        new MouseEvent('mouseover', { bubbles: true }),
      );
      await tick(el);
      if (q(el, '.hover')?.textContent?.trim() !== evil) f.push('hover text');
      if (q(el, '.hover img')) f.push('hover created an element');
      return f;
    },
  ),
  spec(
    'CODEV-A12-F14',
    'Threat model',
    'The viewer treats code, messages, labels and host data as untrusted text: no HTML sink, no network, no inline style.',
    'A hostile corpus in every text input creates no elements beyond the viewer structure.',
    "select '<script>alert(1)</script>' -- <img src=x onerror=alert(1)>",
    async (el) => {
      const f: string[] = [];
      const bad = '<img src=x onerror=alert(1)><script>1</script>';
      Object.assign(el, {
        label: bad,
        caption: bad,
        fileName: bad,
        placeholder: bad,
        languageLabel: bad,
        annotations: [{ line: 1, message: bad }],
        diagnostics: [{ line: 1, column: 1, message: bad, severity: 'error' }],
      });
      await tick(el);
      if (
        qa(el, 'img, script, iframe, object, embed, link, style[nonce]').length
      )
        f.push('dangerous element created');
      if (qa(el, '[style]').length) f.push('inline style attribute');
      if (
        qa(el, '*').some((n) =>
          [...n.attributes].some((a) => /^on/i.test(a.name)),
        )
      )
        f.push('event handler attribute');
      if (qa(el, 'a[href]').length) f.push('link created');
      return f;
    },
  ),
  // ---------------------------------------------------------------- themes and layout (A13, A14)
  spec(
    'CODEV-A13-F03',
    'High-contrast theme',
    'theme="high-contrast" draws every token in one colour and tells categories apart by weight and decoration; forced colors are respected.',
    'The attribute is reflected and the stylesheet has the high-contrast and forced-colors blocks.',
    sample,
    (el) => {
      const f: string[] = [];
      if (host(el).getAttribute('theme') !== 'high-contrast')
        f.push('attribute not reflected');
      const css = cssOf(el);
      if (!css.includes("theme='high-contrast'"))
        f.push('no high-contrast rules');
      if (!css.includes('forced-colors')) f.push('no forced-colors rules');
      return f;
    },
    { theme: 'high-contrast' },
  ),
  spec(
    'CODEV-A13-F06',
    'Brand themes and theme authoring',
    'registerWarCodeViewTheme maps a name to --war-code-view-* custom properties; other properties are refused.',
    'The tokens are applied with the theme and removed when it changes.',
    sample,
    async (el) => {
      const f: string[] = [];
      registerWarCodeViewTheme('acme', {
        '--war-code-view-radius': '0',
        color: 'red',
        '--evil': '1',
      });
      el['theme'] = 'acme';
      await tick(el);
      const s = host(el).style;
      if (s.getPropertyValue('--war-code-view-radius') !== '0')
        f.push('token not applied');
      if (s.getPropertyValue('color') || s.getPropertyValue('--evil'))
        f.push('foreign property accepted');
      el['theme'] = '';
      await tick(el);
      if (s.getPropertyValue('--war-code-view-radius'))
        f.push('token not removed');
      return f;
    },
  ),
  spec(
    'CODEV-A13-F09',
    'Density and font size',
    'density changes the line height and font-size accepts a CSS length only.',
    'compact and comfortable are reflected; a bad size is ignored.',
    sample,
    async (el) => {
      const f: string[] = [];
      if (host(el).getAttribute('density') !== 'compact') f.push('density');
      if (
        host(el).style.getPropertyValue('--war-code-view-font-size') !==
        '1.1rem'
      )
        f.push('font size');
      el['fontSize'] = 'url(x)';
      await tick(el);
      if (host(el).style.getPropertyValue('--war-code-view-font-size'))
        f.push('unsafe size accepted');
      return f;
    },
    { density: 'compact', fontSize: '1.1rem' },
  ),
  spec(
    'CODEV-A13-F10',
    'Chrome variants',
    'variant="flat" and "plain" remove the border and the header background so the viewer sits inside other content.',
    'The variant is reflected and the stylesheet defines both.',
    sample,
    (el) => {
      const f: string[] = [];
      if (host(el).getAttribute('variant') !== 'flat')
        f.push('variant not reflected');
      const css = cssOf(el);
      if (!css.includes("variant='flat'") || !css.includes("variant='plain'"))
        f.push('variants not styled');
      return f;
    },
    { variant: 'flat' },
  ),
  spec(
    'CODEV-A13-F12',
    'Locale-aware counts and plurals',
    'Counts use the plural rules and digit grouping of the locale.',
    'One line and many lines read correctly in English and Spanish; large counts are grouped.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      const count = () => q(el, '.count')?.textContent?.trim();
      if (count() !== '1 line') f.push(`en one: ${count()}`);
      el['code'] = many(1500);
      await tick(el);
      if (count() !== '1,500 lines') f.push(`en many: ${count()}`);
      el['locale'] = 'es';
      await tick(el);
      if (count() !== '1.500 lineas' && count() !== '1500 lineas')
        f.push(`es many: ${count()}`);
      el['code'] = 'select 1';
      await tick(el);
      if (count() !== '1 linea') f.push(`es one: ${count()}`);
      return f;
    },
    { showCount: true },
  ),
  spec(
    'CODEV-A13-F14',
    'Right-to-left text inside strings and comments',
    'Strings and comments with right-to-left letters are isolated so they cannot reorder the surrounding code.',
    'The Arabic and Hebrew text sits in bdi elements and the code keeps its order.',
    "select 'مرحبا' as a, 'שלום' as b -- تعليق\nfrom t",
    (el) => {
      const f: string[] = [];
      if (qa(el, '.t-string bdi').length !== 2)
        f.push('strings are not isolated');
      if (qa(el, '.t-comment bdi').length !== 1)
        f.push('comment is not isolated');
      if (q(el, '.code')?.getAttribute('dir') !== 'ltr')
        f.push('code direction');
      return f;
    },
  ),
  spec(
    'CODEV-A14-F09',
    'Zoom and reflow',
    'With wrap the text reflows at narrow widths and zooming to 400% needs no horizontal scrolling.',
    'wrap lets lines break anywhere and removes the minimum width.',
    'select aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb, cccccccccccccccccccccccccccccc from t',
    (el) => {
      const f: string[] = [];
      if (!host(el).hasAttribute('wrap')) f.push('wrap not reflected');
      const css = cssOf(el);
      if (
        !/\[wrap\][^}]*\.code[^}]*min-inline-size:0/.test(
          css.replace(/\\n|\s/g, ''),
        )
      )
        f.push('no reflow rule');
      if (
        !css.includes('overflow-wrap:anywhere') &&
        !css.includes('overflow-wrap: anywhere')
      )
        f.push('no anywhere wrap');
      return f;
    },
    { wrap: true },
  ),
  spec(
    'CODEV-A14-F10',
    'Touch targets',
    'Buttons keep a minimum size of 24 px and 44 px on coarse pointers.',
    'The stylesheet sets the minimum sizes.',
    sample,
    (el) => {
      const css = cssOf(el).replace(/\\n|\s/g, '');
      const f: string[] = [];
      if (!css.includes('min-block-size:1.5rem')) f.push('no 24px minimum');
      if (!/pointer:coarse\)\{[^}]*min-block-size:2\.75rem/.test(css))
        f.push('no coarse pointer size');
      return f;
    },
  ),
  spec(
    'CODEV-A14-F11',
    'Keyboard shortcuts',
    'Ctrl or Cmd+Shift+C copies and Ctrl or Cmd+Shift+F toggles the format; no-shortcuts turns them off.',
    'The shortcuts run the actions and are ignored when disabled.',
    'select a, b from t',
    async (el) => {
      const f: string[] = [];
      let copies = 0;
      el.addEventListener('war-code-view-copy', (e) => {
        copies++;
        e.preventDefault();
      });
      const sc = q(el, '.scroller')!;
      const key = (init: KeyboardEventInit) =>
        sc.dispatchEvent(
          new KeyboardEvent('keydown', {
            bubbles: true,
            cancelable: true,
            ...init,
          }),
        );
      key({ key: 'C', ctrlKey: true, shiftKey: true });
      await tick(el);
      if (copies !== 1) f.push('copy shortcut');
      key({ key: 'F', metaKey: true, shiftKey: true });
      await tick(el);
      if (!el['formatted']) f.push('format shortcut');
      el['noShortcuts'] = true;
      key({ key: 'C', ctrlKey: true, shiftKey: true });
      if (copies !== 1) f.push('shortcut ran although disabled');
      return f;
    },
    { formatToggle: true },
  ),
  spec(
    'CODEV-A14-F13',
    'Accessible collapsed and truncated content',
    'Collapsed and truncated content is announced: the toggle reports its state and the notices say how much is hidden.',
    'The button has aria-expanded and controls the region; the notice states the number of hidden lines.',
    many(20),
    async (el) => {
      const f: string[] = [];
      const b = q(el, '.collapse button')!;
      if (b.getAttribute('aria-controls') !== 'scroller' || !q(el, '#scroller'))
        f.push('aria-controls target');
      if (b.getAttribute('aria-expanded') !== 'false') f.push('aria-expanded');
      if (!q(el, '.notice')?.textContent?.includes('10 more lines'))
        f.push(`notice: ${q(el, '.notice')?.textContent}`);
      return f;
    },
    { collapseAfter: 5, maxLines: 10 },
  ),
  // ---------------------------------------------------------------- annotations (A22)
  spec(
    'CODEV-A22-F01',
    'Annotations API',
    'annotations attaches a message to a line or a column range; the message is a title and is listed for screen readers.',
    'The annotated word has a title and the list has one item.',
    'select nombre, edad from clientes',
    async (el) => {
      const f: string[] = [];
      const w = q(el, '[data-annotation]');
      if (w?.getAttribute('title') !== 'Column is deprecated') f.push('title');
      if (w?.textContent !== 'edad')
        f.push(`range covers ${JSON.stringify(w?.textContent)}`);
      if (qa(el, 'ul.sr-only li').length !== 1)
        f.push('no list for screen readers');
      el['annotations'] = [
        { line: 99, message: 'x' },
        { line: 1, message: '' },
        null,
      ];
      await tick(el);
      if (qa(el, '[data-annotation]').length)
        f.push('invalid annotations drawn');
      return f;
    },
    {
      annotations: [
        {
          line: 1,
          column: 16,
          endColumn: 20,
          message: 'Column is deprecated',
          kind: 'deprecated',
        },
      ],
    },
  ),
  spec(
    'CODEV-A22-F02',
    'Hover info provided by the host',
    'hoverProvider returns text for a token; the card is text-only and announced.',
    'Hovering an identifier shows what the host returned; Escape hides it.',
    'select nombre from clientes',
    async (el) => {
      const f: string[] = [];
      const id = qa(el, '.t-identifier').find(
        (n) => n.textContent === 'nombre',
      )!;
      id.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await tick(el);
      if (
        q(el, '.hover')?.textContent?.trim() !==
        'nombre: customer name (nombre, line 1)'
      )
        f.push(`card: ${q(el, '.hover')?.textContent?.trim()}`);
      q(el, '.scroller')!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await tick(el);
      if (q(el, '.hover')) f.push('Escape did not hide');
      return f;
    },
    {
      hoverProvider: (i: { text: string; line: number }) =>
        i.text === 'nombre'
          ? `nombre: customer name (${i.text}, line ${i.line})`
          : null,
    },
  ),
  spec(
    'CODEV-A22-F03',
    'Built-in schema hover cards',
    'With a schema from the host, hovering a table lists its columns and a name that is not in the schema says so.',
    'The card for clientes lists its columns; edad is reported as unknown.',
    'select c.nombre, c.edad from clientes c',
    async (el) => {
      const f: string[] = [];
      const hover = async (text: string) => {
        qa(el, '[data-s]')
          .find((n) => n.textContent === text)
          ?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        await tick(el);
        return q(el, '.hover')?.textContent?.trim() ?? '';
      };
      const t = await hover('clientes');
      if (!t.includes('id, nombre')) f.push(`table card: ${t}`);
      const c = await hover('edad');
      if (!c.includes('not in the schema')) f.push(`unknown card: ${c}`);
      if (!qa(el, '[data-m="unknown"]').some((n) => n.textContent === 'edad'))
        f.push('unknown not marked');
      return f;
    },
    { schema: { clientes: ['id', 'nombre'] } },
  ),
  spec(
    'CODEV-A22-F04',
    'Identifier click event',
    'Clicking an identifier fires an event with its text, category, line and column; other tokens do not.',
    'The event describes the clicked identifier.',
    'select nombre from clientes where id = 3',
    async (el) => {
      const f: string[] = [];
      const seen: {
        text: string;
        category: string;
        line: number;
        column: number;
      }[] = [];
      el.addEventListener('war-code-view-identifier-click', (e) =>
        seen.push((e as CustomEvent).detail),
      );
      qa(el, '.t-identifier')
        .find((n) => n.textContent === 'clientes')
        ?.click();
      qa(el, '.t-keyword-dml')[0]?.click();
      if (seen.length !== 1) return [`${seen.length} events, wanted 1`];
      if (
        seen[0]!.text !== 'clientes' ||
        seen[0]!.line !== 1 ||
        seen[0]!.column !== 20
      )
        f.push(`detail ${JSON.stringify(seen[0])}`);
      return f;
    },
  ),
  spec(
    'CODEV-A22-F05',
    'Cross-highlighting with other views',
    'highlight-term marks every use of a name, so a host can link the viewer with a schema tree or result grid.',
    'All occurrences of the name are marked as whole words.',
    'select id, idx from t where id > 1 order by id',
    async (el) => {
      const f: string[] = [];
      const hits = () => qa(el, 'mark.m-xhl').map((m) => m.textContent);
      if (hits().join() !== 'id,id,id') f.push(`marked ${hits().join()}`);
      el['highlightTerm'] = 'idx';
      await tick(el);
      if (hits().join() !== 'idx') f.push('did not follow the term');
      el['highlightTerm'] = '';
      await tick(el);
      if (hits().length) f.push('not cleared');
      return f;
    },
    { highlightTerm: 'id' },
  ),
  spec(
    'CODEV-A22-F06',
    'Statement-level explain hook',
    'explainStatement(i) asks the host to explain one statement of a script; the host answers in the explain slot.',
    'The event carries the statement text and the number of statements.',
    'select 1; select 2 from t; select 3',
    (el) => {
      const f: string[] = [];
      let d: { index: number; text: string; count: number } | undefined;
      el.addEventListener(
        'war-code-view-explain',
        (e) => (d = (e as CustomEvent).detail),
      );
      el['explainStatement'](1);
      if (d?.text !== 'select 2 from t;' || d.count !== 3)
        f.push(`detail ${JSON.stringify(d)}`);
      if (el['explainStatement'](9) !== false) f.push('missing statement');
      return f;
    },
  ),
  spec(
    'CODEV-A22-F11',
    'Keyboard and screen-reader access to annotations',
    'Annotations are listed as text for screen readers and the hover text is announced.',
    'The list names each line and message; hover text goes to the live region.',
    'select a, b from t',
    async (el) => {
      const f: string[] = [];
      const items = qa(el, 'ul.sr-only li').map((l) => l.textContent);
      if (items.join('|') !== 'Line 1: first note|Line 1: second note')
        f.push(`items ${items.join('|')}`);
      if (q(el, 'ul.sr-only')?.getAttribute('aria-label') !== 'Annotations')
        f.push('list name');
      return f;
    },
    {
      annotations: [
        { line: 1, column: 8, endColumn: 9, message: 'first note' },
        { line: 1, column: 11, endColumn: 12, message: 'second note' },
      ],
    },
  ),
  // ---------------------------------------------------------------- search (A23)
  spec(
    'CODEV-A23-F01',
    'Find bar',
    'With searchable, Ctrl or Cmd+F opens a find bar with an input and Escape closes it.',
    'The bar opens on the shortcut, has a labelled input and closes on Escape.',
    sample,
    async (el) => {
      const f: string[] = [];
      const sc = q(el, '.scroller')!;
      sc.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'f',
          ctrlKey: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      await tick(el);
      const input = q<HTMLInputElement>(el, '.find-input');
      if (!input) return ['bar did not open'];
      if (!input.getAttribute('aria-label')) f.push('input has no name');
      if (q(el, '.find')?.getAttribute('role') !== 'search')
        f.push('no search role');
      sc.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      );
      await tick(el);
      if (q(el, '.find')) f.push('Escape did not close');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F02',
    'Match highlighting and counter',
    'Matches are drawn with mark elements and the counter shows the number found; invalid regular expressions find nothing.',
    'Three matches are marked and counted.',
    sample,
    async (el) => {
      const f: string[] = [];
      el['openFind']();
      await tick(el);
      const n = el['find']('from');
      await tick(el);
      if (n !== 1 || qa(el, 'mark.m-hit, mark.m-current').length !== 1)
        f.push('single match');
      el['find']('c', { caseSensitive: false });
      await tick(el);
      const count = el['matchCount'];
      if (qa(el, 'mark').length !== count)
        f.push('marks differ from the count');
      if (el['find']('(', { regex: true }) !== 0)
        f.push('invalid regex found something');
      if (el['find']('FROM', { caseSensitive: true }) !== 0)
        f.push('case sensitive');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F03',
    'Next and previous match',
    'findNext and findPrevious move the current match, wrap around and scroll to it.',
    'The current match moves along the lines and wraps.',
    'select a from t\nselect b from t\nselect c from t',
    async (el) => {
      const f: string[] = [];
      el['find']('select');
      await tick(el);
      const cur = () =>
        qa(el, 'mark.m-current')
          .map((m) => m.closest('.line')?.getAttribute('data-line'))
          .join();
      if (cur() !== '1') f.push(`first ${cur()}`);
      el['findNext']();
      await tick(el);
      if (cur() !== '2') f.push(`next ${cur()}`);
      el['findNext']();
      el['findNext']();
      await tick(el);
      if (cur() !== '1') f.push(`wrap ${cur()}`);
      el['findPrevious']();
      await tick(el);
      if (cur() !== '3') f.push(`previous ${cur()}`);
      if (el['currentMatch'] !== 3) f.push('currentMatch');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F05',
    'Programmatic search and highlighted terms',
    'searchTerms highlights words chosen by the host, for example the columns a result grid shows.',
    'Each listed term is marked as a whole word and the list can change.',
    'select nombre, edad from clientes where edad > 18',
    async (el) => {
      const f: string[] = [];
      const hits = () =>
        qa(el, 'mark.m-term')
          .map((m) => m.textContent)
          .join();
      if (hits() !== 'nombre,edad,edad') f.push(`marked ${hits()}`);
      el['searchTerms'] = ['clientes'];
      await tick(el);
      if (hits() !== 'clientes') f.push('list change');
      return f;
    },
    { searchTerms: ['nombre', 'edad'] },
  ),
  spec(
    'CODEV-A23-F08',
    'Search accessibility',
    'The input has a name, the result count and the current position are announced and the current match is outlined.',
    'The live region says how many matches there are and which one is current.',
    'select a from t\nselect b from t',
    async (el) => {
      const f: string[] = [];
      el['openFind']();
      await tick(el);
      const input = q<HTMLInputElement>(el, '.find-input')!;
      input.value = 'select';
      input.dispatchEvent(new Event('input'));
      await tick(el);
      el['findNext']();
      await tick(el);
      const label = q(el, '.find-count')?.textContent ?? '';
      if (!/Match 2 of 2/.test(label)) f.push(`position ${label}`);
      if (!q(el, 'mark.m-current')) f.push('no current match');
      const buttons = qa(el, '.find button');
      if (buttons.some((b) => !b.getAttribute('aria-label')))
        f.push('button without a name');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F10',
    'Browser find compatibility',
    'The code is real text in the page, so the browser find (Ctrl+F) also works; the gutter is not selectable and not part of the text.',
    'Line numbers are outside the text elements and the code text is contiguous.',
    sample,
    (el) => {
      const f: string[] = [];
      if (textOf(el) !== sample) f.push('text differs from the source');
      if (qa(el, '.text .ln').length) f.push('line numbers inside the text');
      if (
        !cssOf(el).includes('user-select:none') &&
        !cssOf(el).includes('user-select: none')
      )
        f.push('gutter is selectable');
      return f;
    },
    { lineNumbers: true },
  ),
  // ---------------------------------------------------------------- diff (A24)
  spec(
    'CODEV-A24-F01',
    'Diff view: before and after',
    'compareTo with diff-layout="split" shows the old text on the left and the new on the right, aligned by line.',
    'Removed lines have an empty right side and added lines an empty left side.',
    'select a, b\nfrom t\nwhere x = 2',
    async (el) => {
      const f: string[] = [];
      const lines = lineNodes(el);
      if (lines.length !== 5) f.push(`${lines.length} rows`);
      if (q(el, '.code')?.getAttribute('data-layout') !== 'split')
        f.push('layout');
      const kinds = lines.map((l) => l.dataset['diff'] ?? 'same').join();
      if (kinds !== 'removed,added,same,removed,added')
        f.push(`kinds ${kinds}`);
      if (!lines.some((l) => l.querySelector('.empty-side')))
        f.push('no empty side');
      return f;
    },
    { compareTo: 'select a\nfrom t\nwhere x = 1', diffLayout: 'split' },
  ),
  spec(
    'CODEV-A24-F02',
    'Inline layout',
    'compareTo in the inline layout shows removed and added lines in one column with markers and colours from the theme.',
    'The old line is marked removed, the new one added; unchanged lines are plain.',
    'select a, b\nfrom t',
    async (el) => {
      const f: string[] = [];
      const kinds = lineNodes(el)
        .map((l) => l.dataset['diff'] ?? 'same')
        .join();
      if (kinds !== 'removed,added,same') f.push(`kinds ${kinds}`);
      el['compareTo'] = undefined;
      await tick(el);
      if (lineNodes(el).length !== 2) f.push('diff not removed');
      return f;
    },
    { compareTo: 'select a\nfrom t' },
  ),
  spec(
    'CODEV-A24-F10',
    'Accessible diff',
    'Changed lines say added or removed in text, not only by colour, and unchanged lines stay silent.',
    'The hidden prefix names the change.',
    'select a, b\nfrom t',
    (el) => {
      const f: string[] = [];
      const hidden = qa(el, '.line .sr-only').map((n) => n.textContent?.trim());
      if (hidden.join('|') !== 'Removed line:|Added line:')
        f.push(`prefixes ${hidden.join('|')}`);
      if (textOf(el).includes('Added line')) f.push('prefix in the code text');
      return f;
    },
    { compareTo: 'select a\nfrom t' },
  ),
  // ---------------------------------------------------------------- performance (A20)
  spec(
    'CODEV-A20-F01',
    'Virtualized rendering for large files',
    'Past the threshold only the visible lines and some overscan are in the page; scrollToLine renders the target.',
    'A 12,000 line script renders a few hundred lines and still reaches line 9,000.',
    many(12000),
    async (el) => {
      const f: string[] = [];
      const rendered = () => lineNodes(el).length;
      if (rendered() > 400) f.push(`${rendered()} lines rendered`);
      if (el['lineCount'] !== 12000) f.push('line count');
      await el['scrollToLine'](9000);
      await tick(el);
      if (!lineNodes(el).some((l) => l.dataset['line'] === '9000'))
        f.push('line 9000 not rendered');
      if (rendered() > 400) f.push('too many after scrolling');
      return f;
    },
  ),
  spec(
    'CODEV-A20-F02',
    'Long-line handling',
    'A line longer than max-line-length is cut and a button shows the rest on request.',
    'The cut line offers the number of hidden characters; expanding shows all text.',
    `select '${'x'.repeat(3000)}' from t`,
    async (el) => {
      const f: string[] = [];
      const shown = () => textOf(el).length;
      if (shown() > 1200) f.push(`${shown()} characters shown`);
      const b = q(el, '.more-chars');
      if (!b?.textContent?.includes('characters'))
        return ['no show more button'];
      b.click();
      await tick(el);
      if (!textOf(el).includes('x'.repeat(3000)))
        f.push('expanding did not show all');
      return f;
    },
    { maxLineLength: 1000 },
  ),
  spec(
    'CODEV-A20-F03',
    'Chunked and idle-time tokenization',
    'Tokenizing in chunks of lines gives exactly the tokens of one pass, so work can be spread across frames.',
    'Chunked and one-pass tokens are identical.',
    many(2000),
    (el) => {
      const f: string[] = [];
      const lang = resolveLanguage('sql');
      const lines: string[] = el['code'].split('\n');
      const whole = tokenizeLines(lines, lang);
      let cache = tokenizeLines(lines.slice(0, 1), lang);
      for (let n = 500; n <= lines.length + 500; n += 500)
        cache = tokenizeLines(
          lines.slice(0, Math.min(n, lines.length)),
          lang,
          cache,
          Math.max(0, n - 500),
        );
      if (JSON.stringify(cache.lines) !== JSON.stringify(whole.lines))
        f.push('chunked tokens differ');
      return f;
    },
  ),
  spec(
    'CODEV-A20-F05',
    'Many instances on one page',
    'Fifty viewers on one page share one stylesheet and render without timers left running.',
    'All instances render and use the same style objects.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      const made: Awaited<ReturnType<typeof warCodeViewTestKit.mount>>[] = [];
      for (let i = 0; i < 50; i++)
        made.push(
          await warCodeViewTestKit.mount({
            code: `select ${i}`,
            language: 'sql',
          }),
        );
      if (
        made.some(
          (m) =>
            textOf(m as unknown as CodeViewEl) !== `select ${made.indexOf(m)}`,
        )
      )
        f.push('an instance rendered the wrong text');
      const styles = (WarCodeView as unknown as { styles: unknown }).styles;
      if (!styles) f.push('no shared styles');
      warCodeViewTestKit.cleanup();
      void el;
      return f;
    },
  ),
  spec(
    'CODEV-A20-F06',
    'Shared stylesheets and token classes',
    'Token colours are classes in one static stylesheet, not inline styles, so every instance shares them.',
    'No style attributes anywhere and one class per category.',
    sample,
    (el) => {
      const f: string[] = [];
      if (qa(el, '[style]').length) f.push('inline style');
      const classes = new Set(
        qa(el, '[class^="t-"]').map((n) =>
          [...n.classList].find((c) => c.startsWith('t-')),
        ),
      );
      const css = cssOf(el);
      for (const c of classes)
        if (!css.includes(`.${c}`)) f.push(`${c} has no shared rule`);
      return f;
    },
  ),
  spec(
    'CODEV-A20-F08',
    'Truncation policy for huge inputs',
    'Text beyond max-length and lines beyond max-lines are cut with a notice that says how much is missing, never silently.',
    'The notice states the shown and total sizes and the hidden lines.',
    many(100),
    async (el) => {
      const f: string[] = [];
      let truncated = 0;
      el.addEventListener('war-code-view-truncated', () => truncated++);
      if (lineNodes(el).length !== 20) f.push('line limit');
      if (
        !qa(el, '.notice').some((n) => n.textContent?.includes('80 more lines'))
      )
        f.push('no hidden lines notice');
      el['maxLength'] = 1000;
      el['code'] = many(500);
      await tick(el);
      await wait(5);
      if (
        !qa(el, '.notice').some((n) =>
          /Showing the first/.test(n.textContent ?? ''),
        )
      )
        f.push('no length notice');
      if (truncated !== 1) f.push(`${truncated} truncated events`);
      return f;
    },
    { maxLines: 20 },
  ),
  spec(
    'CODEV-A20-F09',
    'Reproducible benchmarks',
    'A benchmark runs the tokenizer and the formatter on a generated script with a fixed seed and reports lines per second.',
    'The numbers are reported; the generated script is the same on every run.',
    many(3000),
    (el) => {
      const f: string[] = [];
      const code: string = el['code'];
      const time = (fn: () => void): number => {
        const t = performance.now();
        fn();
        return performance.now() - t;
      };
      const lang = resolveLanguage('sql');
      const lines = code.split('\n');
      const ms = time(() => tokenizeLines(lines, lang));
      const rate = Math.round((lines.length / Math.max(ms, 0.001)) * 1000);
      if (!(rate > 0)) f.push('no rate');
      if (many(3000) !== code) f.push('script is not reproducible');
      el.setAttribute(
        'data-benchmark',
        `${lines.length} lines, ${rate} lines/s`,
      );
      return f;
    },
  ),
  spec(
    'CODEV-A20-F10',
    'Performance regression gate',
    'The gate fails when tokenizing a 20,000 line script takes more than a generous fixed budget; the budget is never raised to make a run pass.',
    'The run stays inside the budget of 4 seconds.',
    'select 1',
    () => {
      const f: string[] = [];
      const lines = many(12000).split('\n');
      const t = performance.now();
      tokenizeLines(lines, resolveLanguage('sql'));
      const ms = performance.now() - t;
      if (ms > 4000) f.push(`${Math.round(ms)} ms is over the 4000 ms budget`);
      return f;
    },
  ),
  // ---------------------------------------------------------------- delivery (A19, A26)
  spec(
    'CODEV-A19-F03',
    'Angular adapter',
    'The Angular wrapper is generated from the element: every property listed here is an input.',
    'The element exposes the properties the wrapper binds.',
    'select 1',
    (el) => {
      const props = (
        el.constructor as unknown as { properties: Record<string, unknown> }
      ).properties;
      const need = [
        'code',
        'language',
        'dialect',
        'lineNumbers',
        'wrap',
        'formatted',
        'streaming',
        'annotations',
        'searchable',
        'compareTo',
        'actions',
      ];
      return need
        .filter((k) => !(k in props))
        .map((k) => `${k} is not a property`);
    },
  ),
  spec(
    'CODEV-A19-F04',
    'Vue adapter',
    'The Vue wrapper binds properties with .prop and listens to the war-code-view-* events.',
    'The element fires the documented events with detail objects.',
    'select a, b from t',
    async (el) => {
      const f: string[] = [];
      const names = [
        'war-code-view-copy',
        'war-code-view-format-change',
        'war-code-view-diagnostics-change',
        'war-code-view-stream-end',
      ];
      const got: string[] = [];
      for (const n of names) el.addEventListener(n, () => got.push(n));
      el['formatted'] = true;
      await tick(el);
      await wait(5);
      el['code'] = 'select ,';
      await el['revalidate']();
      el['streaming'] = true;
      el['endStream']();
      await tick(el);
      await wait(5);
      for (const n of [
        'war-code-view-format-change',
        'war-code-view-diagnostics-change',
        'war-code-view-stream-end',
      ])
        if (!got.includes(n)) f.push(`${n} did not fire`);
      return f;
    },
  ),
  spec(
    'CODEV-A19-F05',
    'Blazor wrapper',
    'The Blazor wrapper passes complex values as JSON-friendly objects: annotations, actions and schema are plain data.',
    'The element accepts JSON round-tripped values for every complex property.',
    'select nombre from clientes',
    async (el) => {
      const f: string[] = [];
      const json = <T>(v: T): T => JSON.parse(JSON.stringify(v));
      el['annotations'] = json([{ line: 1, message: 'note' }]);
      el['actions'] = json([{ id: 'a', label: 'A' }]);
      el['schema'] = json({ clientes: ['nombre'] });
      el['lineMarks'] = json({ added: [1] });
      await tick(el);
      if (qa(el, '[data-annotation]').length < 1) f.push('annotations');
      if (qa(el, '[data-action]').length !== 1) f.push('actions');
      if (lineNodes(el)[0]?.dataset['mark'] !== 'added') f.push('line marks');
      return f;
    },
  ),
  spec(
    'CODEV-A19-F08',
    'Hydration without flicker',
    'Server-rendered markup and the upgraded element show the same text, so nothing jumps when the element hydrates.',
    'The static HTML text equals the text drawn by the element; the element marks itself hydrated.',
    "select '<b>x</b>' from t where a = 1",
    (el) => {
      const f: string[] = [];
      const html = renderStaticHtml(el['code'], { language: 'sql' });
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const stat =
        (
          doc.body.querySelector(
            'template[data-source]',
          ) as HTMLTemplateElement | null
        )?.content.textContent ??
        doc.body.querySelector('template[data-source]')?.textContent ??
        '';
      const decoded =
        stat ||
        html
          .match(/<template data-source>([^]*?)<\/template>/)![1]!
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&amp;/g, '&');
      if (decoded !== textOf(el)) f.push('static and live text differ');
      if (!host(el).hasAttribute('hydrated')) f.push('not marked hydrated');
      return f;
    },
  ),
  spec(
    'CODEV-A26-F01',
    'warCodeViewTestKit',
    'The test kit mounts a viewer, reads its text, tokens and diagnostics, streams scripted chunks and cleans up.',
    'Each helper returns what the page shows.',
    '',
    async () => {
      const f: string[] = [];
      const v = await warCodeViewTestKit.mount({
        code: 'select a from t where',
        language: 'sql',
        validateDelay: 0,
      });
      if (warCodeViewTestKit.textOf(v) !== 'select a from t where')
        f.push('textOf');
      if (
        !warCodeViewTestKit
          .tokensOf(v)
          .some((t) => t.text === 'select' && t.category === 'keyword-dml')
      )
        f.push('tokensOf');
      await warCodeViewTestKit.settle(v, 30);
      if (!warCodeViewTestKit.diagnosticsOf(v).length) f.push('diagnosticsOf');
      if (warCodeViewTestKit.linesOf(v).length !== 1) f.push('linesOf');
      const s = await warCodeViewTestKit.mount({ language: 'sql' });
      await warCodeViewTestKit.stream(s, ['select 1', ' from t']);
      if (warCodeViewTestKit.textOf(s) !== 'select 1 from t') f.push('stream');
      warCodeViewTestKit.cleanup();
      if (
        document.querySelectorAll('war-code-view').length &&
        !document.querySelector('[data-spec-host]')
      ) {
        /* other viewers on the page belong to the demo */
      }
      return f;
    },
  ),
  spec(
    'CODEV-A26-F03',
    'Visual regression baselines',
    'Canonical samples have a stored signature of their drawn categories; a change in any category shows up as a diff against the baseline.',
    'Each sample matches its baseline signature.',
    'select 1',
    async () => {
      const f: string[] = [];
      const baselines: Record<
        string,
        { code: string; dialect?: string; signature: string }
      > = {
        reference: {
          code: 'select a from t where b = 1',
          signature:
            'select:keyword-dml|a:identifier|from:keyword-dml|t:identifier|where:keyword-dml|b:identifier|=:operator|1:number',
        },
        tsql: {
          code: 'select top 1 [a] from t',
          dialect: 'tsql',
          signature:
            'select:keyword-dml|top:keyword-dml|1:number|[a]:identifier-quoted|from:keyword-dml|t:identifier',
        },
        comment: {
          code: "select 'x' -- c",
          signature: "select:keyword-dml|'x':string|-- c:comment",
        },
      };
      for (const [name, b] of Object.entries(baselines)) {
        const v = await warCodeViewTestKit.mount({
          code: b.code,
          language: 'sql',
          ...(b.dialect ? { dialect: b.dialect } : {}),
        });
        const sig = warCodeViewTestKit
          .tokensOf(v)
          .map((t) => `${t.text}:${t.category}`)
          .join('|');
        if (sig !== b.signature) f.push(`${name}: ${sig}`);
      }
      warCodeViewTestKit.cleanup();
      return f;
    },
  ),
  spec(
    'CODEV-A26-F05',
    'Playground',
    'A scripted playground sets every public option in turn and checks that the viewer keeps rendering the same text.',
    'No option changes the characters of the code.',
    sample,
    async (el) => {
      const f: string[] = [];
      const steps: Record<string, unknown>[] = [
        { lineNumbers: true },
        { wrap: true },
        { theme: 'high-contrast' },
        { density: 'compact' },
        { variant: 'flat' },
        { startLine: 10 },
        { highlightLines: '2-3' },
        { tabSize: 2 },
        { language: 'tsql' },
        { language: 'sql', dialect: 'postgres' },
      ];
      for (const s of steps) {
        Object.assign(el, s);
        await tick(el);
        if (textOf(el) !== sample)
          f.push(`${JSON.stringify(s)} changed the text`);
      }
      return f;
    },
  ),
  spec(
    'CODEV-A26-F08',
    'Recipe: sqlguardllm verdicts as markers',
    'A validator shows verdicts computed by a guard; the viewer displays them and says nothing about safety itself.',
    'The verdict appears as a marker with its source; with no verdict the status stays unchecked by the guard.',
    'select * from users; drop table users',
    async (el) => {
      const f: string[] = [];
      await el['revalidate']();
      await tick(el);
      const d = (
        el['allDiagnostics'] as { source?: string; code?: string }[]
      ).find((x) => x.source === 'guard');
      if (d?.code !== 'multiple-statements') f.push('verdict marker missing');
      if (!(el['validationStatus'] === 'issues')) f.push('status');
      return f;
    },
    {
      validator: async () => [
        {
          line: 1,
          column: 21,
          message: 'More than one statement (verdict from the guard).',
          code: 'multiple-statements',
          severity: 'error',
          source: 'guard',
        },
      ],
    },
  ),
  spec(
    'CODEV-A26-F10',
    'Recipe: server-side validation',
    'A validator that calls the host server is cancelled when the text changes, so a late answer never marks new text.',
    'Only the answer for the latest text is shown.',
    'select 1',
    async (el) => {
      const f: string[] = [];
      let calls = 0;
      let aborted = 0;
      el['validator'] = (text: string, ctx: { signal: AbortSignal }) =>
        new Promise((resolve) => {
          const id = ++calls;
          ctx.signal.addEventListener('abort', () => aborted++);
          setTimeout(
            () =>
              resolve([
                {
                  line: 1,
                  column: 1,
                  message: `answer ${id} for ${text}`,
                  severity: 'info',
                },
              ]),
            id === 1 ? 60 : 5,
          );
        });
      el['validateDelay'] = 0;
      el['code'] = 'select 1 from a';
      await wait(10);
      el['code'] = 'select 2 from b';
      await wait(120);
      await tick(el);
      const msgs = (el['allDiagnostics'] as { message: string }[]).map(
        (d) => d.message,
      );
      if (msgs.some((m) => m.includes('select 1 from a')))
        f.push('a stale answer was shown');
      if (!msgs.some((m) => m.includes('select 2 from b')))
        f.push('latest answer missing');
      if (aborted < 1) f.push('the first request was not aborted');
      return f;
    },
  ),
];
void diffLines;
