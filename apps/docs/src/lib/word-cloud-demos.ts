import {
  chartExamples,
  check,
  choice,
  watch,
  type ChartDemo,
  type ChartElement,
  type ChartProfile,
} from './chart-demo.js';
import type { Example } from './examples.js';
import { titles } from './word-cloud-titles.js';
import {
  renderWordCloudSSR,
  warWordCloudActiveRenderer,
  warWordCloudApiSymbols,
  warWordCloudDependencyAudit,
  warWordCloudGenerateCode,
  warWordCloudInkBox,
  warWordCloudMaxFrameGap,
  warWordCloudNetworkAudit,
  warWordCloudOverlaps,
  warWordCloudUseWorker,
  type WarWordCloudFramework,
  type WarWordCloudRendererChoice,
  type WarWordCloudWorkerMode,
} from '@warlockcode/warui';

const vocab: [string, number, string][] = [
  ['design', 92, 'Craft'],
  ['system', 85, 'Craft'],
  ['tokens', 70, 'Craft'],
  ['theme', 64, 'Craft'],
  ['component', 90, 'Code'],
  ['library', 74, 'Code'],
  ['typescript', 66, 'Code'],
  ['lit', 52, 'Code'],
  ['web', 58, 'Code'],
  ['react', 44, 'Code'],
  ['angular', 41, 'Code'],
  ['vue', 39, 'Code'],
  ['accessibility', 80, 'Quality'],
  ['testing', 55, 'Quality'],
  ['performance', 48, 'Quality'],
  ['docs', 36, 'Quality'],
  ['bundle', 30, 'Quality'],
  ['browser', 28, 'Quality'],
  ['release', 24, 'Ops'],
  ['changelog', 18, 'Ops'],
  ['support', 15, 'Ops'],
  ['size', 12, 'Ops'],
];
const words = vocab.map(([text, value, category], i) => ({
  text,
  value,
  category,
  delta: i % 3 === 0 ? 1 : i % 3 === 1 ? -1 : 0,
  owner: ['Ana', 'Luis', 'Mei'][i % 3],
}));
const next = words.map((w, i) => ({
  ...w,
  value: Math.round(w.value * (i % 2 ? 1.3 : 0.7)) + 3,
}));
const prose = `The design system gives every team the same components. A component library is only useful when the design tokens are stable, and the tokens only matter when the theme is easy to change. Accessibility is part of the design, not a final check, and testing keeps the components honest. Teams that share a design system ship faster, and a shared library of components makes the whole product feel like one product.`;
const prosa = `El sistema de diseño da a cada equipo los mismos componentes. Una biblioteca de componentes solo sirve cuando los tokens son estables, y los tokens solo importan cuando el tema es fácil de cambiar. La accesibilidad es parte del diseño y las pruebas mantienen honestos a los componentes de la biblioteca.`;
const big = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    text: `word${i}`,
    value: 100 - (i % 60),
    category: ['A', 'B', 'C'][i % 3],
  }));
const log = (element: ChartElement, out: HTMLElement, events: string[]) => {
  const lines: string[] = [];
  for (const name of events)
    element.addEventListener(name, (e: Event) => {
      const d = (e as CustomEvent).detail as
        { key?: string; label?: string; placed?: number } | undefined;
      lines.unshift(
        `${name} ${d?.label ?? d?.key ?? (d?.placed !== undefined ? `placed ${d.placed}` : '')}`.trim(),
      );
      out.textContent = lines.slice(0, 6).join('\n');
    });
};
const select = { selectionMode: 'multiple' };
const stats = (element: ChartElement) => element.getStats();
const spots = (element: ChartElement) =>
  element
    .getLayoutItems()
    .slice(0, 4)
    .map(
      (i: { text: string; x: number; y: number }) => `${i.text} ${i.x},${i.y}`,
    )
    .join('  ');

const demos: Record<string, ChartDemo> = {
  'A07-F05': {
    expected:
      'Built-in dictionaries translate the tooltip, table and state texts; unknown locales fall back to English.',
    props: { locale: 'ja' },
    controls: [
      choice('locale', 'Locale', 'ja', ['en', 'es', 'fr', 'de', 'ar', 'ja']),
    ],
    from: (v) => ({ locale: v.locale, lang: v.locale }),
  },
  'A07-F08': {
    expected:
      'Ink boxes use the measured ascent and descent, so dense scripts pack tighter than em boxes.',
    controls: [choice('padding', 'Word padding', '2', ['0', '2', '6'])],
    setup: ({ button, panel, values }) => {
      const out = panel('Boxes for 16px text');
      button('Compare', () => {
        const m = {
          width: 48,
          actualBoundingBoxAscent: 12,
          actualBoundingBoxDescent: 3,
        };
        const padding = Number(values['padding']);
        out.textContent = `ink ${JSON.stringify(warWordCloudInkBox(m, 16, padding))} / em ${JSON.stringify(warWordCloudInkBox(m, 16, padding, 'em'))}`;
      });
    },
  },
  'A08-F06': {
    expected:
      'The server markup is a deterministic SVG that already contains every placed word.',
    setup: ({ button, panel }) => {
      const out = panel('Server SVG');
      button('Render server SVG', () => {
        out.textContent = renderWordCloudSSR(
          words.slice(0, 8).map((w) => ({ text: w.text, value: w.value })),
          { seed: 1 },
        );
      });
    },
  },
  'A08-F09': {
    expected:
      'Every public member of the element is listed with its group and signature.',
    setup: ({ button, panel }) => {
      const out = panel('API');
      const manifest = {
        modules: [
          {
            declarations: [
              {
                tagName: 'war-word-cloud',
                members: [
                  { kind: 'field', name: 'seed', type: { text: 'number' } },
                  {
                    kind: 'method',
                    name: 'getStats',
                    type: { text: '() => Stats' },
                  },
                ],
                events: [{ name: 'war-select' }],
                cssParts: [{ name: 'svg' }],
                cssProperties: [{ name: '--war-wc-font-family' }],
              },
            ],
          },
        ],
      };
      for (const q of ['', 'seed', 'war-'])
        button(`Search "${q}"`, () => {
          out.textContent = warWordCloudApiSymbols(manifest, q)
            .map((s) => `${s.group}: ${s.name} ${s.signature}`)
            .join('\n');
        });
    },
  },
  'A08-F10': {
    expected:
      'The audit lists the runtime dependencies declared by the package manifest.',
    setup: ({ button, panel }) => {
      const out = panel('Audit');
      button('Audit', () => {
        const a = warWordCloudDependencyAudit({
          dependencies: {
            lit: '3.3.3',
            '@warlockcode/warui-core': 'workspace:*',
          },
          license: 'Apache-2.0',
        });
        out.textContent = `runtime: ${a.runtime.join(', ')}; third-party: ${a.thirdParty.join(', ')}; license ${a.license}`;
      });
    },
  },
  'A08-F12': {
    expected:
      'The cloud keeps drawing and updating after it is adopted into another document.',
    setup: ({ element, button, panel }) => {
      const out = panel('Owner document');
      button('Adopt into a secondary document', async () => {
        const other =
          element.ownerDocument.implementation.createHTMLDocument('popout');
        other.body.append(other.adoptNode(element));
        await element.updateComplete;
        out.textContent = `adopted: ${element.ownerDocument === other}`;
      });
    },
  },
  'A09-F01': {
    expected:
      'In auto mode the renderer switches to canvas above the word-count threshold.',
    controls: [
      choice('renderer', 'Renderer', 'auto', ['auto', 'svg', 'canvas']),
      choice('count', 'Words', '250', ['50', '250', '1000']),
    ],
    setup: ({ button, panel, values }) => {
      const out = panel('Active renderer');
      button('Resolve', () => {
        out.textContent = warWordCloudActiveRenderer(
          values['renderer'] as WarWordCloudRendererChoice,
          Number(values['count']),
        );
      });
    },
  },
  'A09-F02': {
    expected:
      'Large clouds run their layout in a worker; the frame monitor shows the longest main-thread gap.',
    controls: [
      choice('mode', 'layoutInWorker', 'auto', ['auto', 'always', 'never']),
    ],
    setup: ({ button, panel, values }) => {
      const out = panel('Layout engine');
      button('Decide for 1500 words', () => {
        const worker = warWordCloudUseWorker(
          values['mode'] as WarWordCloudWorkerMode,
          1500,
          typeof Worker !== 'undefined',
        );
        out.textContent = `${worker ? 'worker' : 'main thread'}; longest frame gap in a sample: ${warWordCloudMaxFrameGap([0, 16, 33, 49])} ms`;
      });
    },
  },
  'A09-F11': {
    expected:
      'The invariant check reports every pair of placed words whose boxes overlap.',
    setup: ({ button, panel }) => {
      const out = panel('Overlaps');
      button('Check sample', () => {
        const pairs = warWordCloudOverlaps([
          { key: 'a', x: 0, y: 0, width: 10, height: 10, placed: true },
          { key: 'b', x: 6, y: 6, width: 10, height: 10, placed: true },
        ]);
        out.textContent = pairs.length ? JSON.stringify(pairs) : 'none';
      });
    },
  },
  'A09-F12': {
    expected:
      'The generated source omits default values and the network audit shows zero requests.',
    controls: [
      choice('framework', 'Framework', 'html', [
        'html',
        'react',
        'angular',
        'vue',
        'blazor',
      ]),
    ],
    setup: ({ button, panel, values }) => {
      const out = panel('Source');
      button('Generate', async () => {
        const net = await warWordCloudNetworkAudit(globalThis, () => undefined);
        out.textContent = `${warWordCloudGenerateCode({ palette: 'categorical', shape: 'circle', searchable: true }, values['framework'] as WarWordCloudFramework)}\nrequests: ${net.requests}`;
      });
    },
  },
  'A01-F01': {
    expected:
      'Records, [word, value] pairs or plain strings each become words; repeated strings count up.',
    controls: [
      choice('shape', 'Input', 'records', ['records', 'pairs', 'strings']),
    ],
    from: (v) => ({
      words: undefined,
      data:
        v.shape === 'pairs'
          ? vocab.map(([t, n]) => [t, n])
          : v.shape === 'strings'
            ? [
                'cloud',
                'cloud',
                'cloud',
                'word',
                'word',
                'chart',
                'data',
                'data',
                'data',
                'data',
                'text',
              ]
            : words,
    }),
  },
  'A01-F02': {
    expected:
      'Raw prose is split into words and counted; the panel shows the counts.',
    props: { corpus: prose, removeStopWords: true, minFontSize: 14 },
    setup: ({ element, panel }) =>
      void watch(element, panel('Counts'), () =>
        JSON.stringify(stats(element)),
      ),
  },
  'A01-F03': {
    expected: 'Any field names are mapped to text, weight and category.',
    props: {
      data: vocab
        .slice(0, 12)
        .map(([term, count, group]) => ({ term, count, group })),
      labelField: 'term',
      valueField: 'count',
      categoryField: 'group',
      legend: 'bottom',
    },
  },
  'A01-F04': {
    expected: 'Linear, square-root or logarithmic scaling of weight into size.',
    controls: [choice('scale', 'Scale', 'log', ['linear', 'sqrt', 'log'])],
    from: (v) => ({ scale: v.scale }),
  },
  'A01-F05': {
    expected: 'Common words are dropped; add your own words to leave out too.',
    props: { corpus: prose },
    controls: [
      check('stop', 'Remove stop words', true),
      choice('extra', 'Also remove', 'component, design', [
        'none',
        'component, design',
      ]),
    ],
    from: (v) => ({
      removeStopWords: v.stop,
      stopWords: v.extra === 'none' ? [] : String(v.extra).split(', '),
    }),
  },
  'A01-F06': {
    expected:
      'Keep only the strongest words or those above a weight; the panel says how many were left out.',
    props: { data: words },
    controls: [
      choice('max', 'Most words', '10', ['5', '10', '22']),
      choice('min', 'Smallest weight', '0', ['0', '30', '60']),
    ],
    from: (v) => ({ maxWords: Number(v.max), minWeight: Number(v.min) }),
    setup: ({ element, panel }) =>
      void watch(element, panel('Stats'), () => JSON.stringify(stats(element))),
  },
  'A01-F07': {
    expected:
      'Words that differ only in case or accents are added together, or kept apart.',
    props: {
      data: [
        ['Lit', 20],
        ['lit', 15],
        ['LIT', 9],
        ['Lít', 7],
        ['café', 12],
        ['cafe', 8],
      ],
      table: 'visible',
    },
    controls: [
      check('merge', 'Merge duplicates', true),
      check('case', 'Case sensitive', false),
      check('fold', 'Ignore accents', true),
    ],
    from: (v) => ({
      mergeDuplicates: v.merge,
      caseSensitive: v.case,
      foldDiacritics: v.fold,
    }),
  },
  'A01-F08': {
    expected:
      'An allowlist keeps only chosen words; the legend filters whole categories.',
    props: { legend: 'bottom' },
    controls: [
      choice('only', 'Keep only', 'all', [
        'all',
        'design, system, component, tokens',
      ]),
    ],
    from: (v) => ({
      includeWords: v.only === 'all' ? undefined : String(v.only).split(', '),
    }),
  },
  'A01-F09': {
    expected: 'Runs of two or three words are counted as phrases.',
    props: {
      corpus: prose,
      removeStopWords: true,
      maxFontSize: 34,
      minFontSize: 12,
    },
    controls: [choice('n', 'Words per phrase', '2', ['1', '2', '3'])],
    from: (v) => ({ ngramSize: Number(v.n) }),
  },
  'A01-F10': {
    expected:
      'The table and keyboard order follow weight or the alphabet; the picture stays the same.',
    props: { table: 'visible', height: 240 },
    controls: [
      choice('sort', 'Order', 'label', ['none', 'asc', 'desc', 'label']),
    ],
    from: (v) => ({ sort: v.sort }),
  },
  'A01-F11': {
    expected: 'Counts of tokens, unique words, shown and left out words.',
    setup: ({ element, panel }) =>
      void watch(element, panel('getStats()'), () => stats(element)),
  },
  'A01-F12': {
    expected:
      'Words can be added or changed one by one without rebuilding the data.',
    setup: ({ element, button, panel }) => {
      watch(
        element,
        panel('Words'),
        () =>
          `${stats(element).unique} words, top: ${element.getLayoutItems()[0]?.text}`,
      );
      button('Add "streaming"', () =>
        element.appendWords([{ text: 'streaming', value: 60 }]),
      );
      button('Boost "docs"', () =>
        element.upsertWord({ text: 'docs', value: 120 }),
      );
    },
  },

  'A02-F01': {
    expected:
      'Words spiral out from the centre in a round or a square pattern.',
    controls: [
      choice('spiral', 'Spiral', 'rectangular', ['archimedean', 'rectangular']),
    ],
    from: (v) => ({ spiral: v.spiral }),
  },
  'A02-F03': {
    expected:
      'Words stay level, turn by right angles or tilt; the share of turned words is set.',
    controls: [
      choice('mode', 'Rotation', 'angled', [
        'horizontal',
        'orthogonal',
        'angled',
        'vertical',
      ]),
      choice('p', 'Share turned', '0.6', ['0.1', '0.3', '0.6']),
    ],
    from: (v) => ({ rotationMode: v.mode, rotationProbability: Number(v.p) }),
  },
  'A02-F04': {
    expected:
      'The cloud fills an ellipse, circle, diamond or the whole box. Custom outlines are not supported.',
    controls: [
      choice('shape', 'Shape', 'diamond', [
        'rectangle',
        'ellipse',
        'circle',
        'diamond',
      ]),
    ],
    from: (v) => ({ shape: v.shape, height: 340 }),
  },
  'A02-F05': {
    expected:
      'When words do not fit: shrink them, draw them clipped at the edge, or leave them out.',
    props: {
      data: big(60),
      maxWords: 60,
      height: 160,
      minFontSize: 12,
      maxFontSize: 60,
    },
    controls: [choice('o', 'Overflow', 'hide', ['shrink', 'clip', 'hide'])],
    from: (v) => ({ overflowStrategy: v.o }),
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Placed'),
        () => `${stats(element).placed} drawn, ${stats(element).unplaced} not`,
      ),
  },
  'A02-F06': {
    expected:
      'Move the centre of the spiral, or start with one chosen word in the middle.',
    controls: [
      choice('anchor', 'First word', 'accessibility', [
        'none',
        'accessibility',
        'docs',
      ]),
      choice('x', 'Shift', '-120', ['-120', '0', '120']),
    ],
    from: (v) => ({
      anchorWord: v.anchor === 'none' ? '' : v.anchor,
      centerX: Number(v.x),
      shape: 'rectangle',
    }),
  },
  'A02-F07': {
    expected:
      'Smallest and largest size, and steps that make sizes fall on a grid.',
    controls: [
      choice('min', 'Smallest', '14', ['9', '14', '20']),
      choice('max', 'Largest', '40', ['30', '40', '70']),
      choice('step', 'Step', '4', ['0', '4', '10']),
    ],
    from: (v) => ({
      minFontSize: Number(v.min),
      maxFontSize: Number(v.max),
      fontSizeStep: Number(v.step),
    }),
  },
  'A02-F08': {
    expected:
      'An event reports the layout; getLayoutItems() lists every word with its place.',
    setup: ({ element, button, panel }) => {
      log(element, panel('Events'), ['war-layout-complete']);
      button('Another layout', () =>
        element.reseed(Math.floor(Math.random() * 1000)),
      );
      const out = panel('First words');
      watch(element, out, () => spots(element));
    },
  },
  'A02-F09': {
    expected: 'Line height and padding give each word more or less room.',
    controls: [
      choice('lh', 'Line height', '1.4', ['0.9', '1.05', '1.4']),
      choice('pad', 'Padding', '8', ['0', '2', '8']),
    ],
    from: (v) => ({ lineHeight: Number(v.lh), padding: Number(v.pad) }),
  },
  'A02-F10': {
    expected: 'Words glide to their new places when the layout changes.',
    props: { animated: true },
    setup: ({ element, button }) => {
      button('Another layout', () =>
        element.reseed(Math.floor(Math.random() * 1000)),
      );
      button(
        'Round / square',
        () =>
          (element.spiral =
            element.spiral === 'archimedean' ? 'rectangular' : 'archimedean'),
      );
    },
  },
  'A02-F11': {
    expected: 'One cloud, or one cluster per category.',
    props: { legend: 'bottom', shape: 'rectangle', height: 360 },
    controls: [choice('mode', 'Layout', 'clustered', ['unified', 'clustered'])],
    from: (v) => ({ layoutMode: v.mode }),
  },
  'A02-F12': {
    expected:
      'The same seed always gives the same layout; reseed() gives a new one.',
    setup: ({ element, button, panel, add }) => {
      const twin = add({ data: words, seed: 7, noAnimation: true });
      element.seed = 7;
      const out = panel('Same seed');
      void Promise.all([element.updateComplete, twin.updateComplete]).then(
        () => {
          out.textContent = `identical: ${spots(element) === spots(twin)}`;
        },
      );
      button('Reseed the first', () => {
        element.reseed(99);
        void element.updateComplete.then(
          () =>
            (out.textContent = `identical: ${spots(element) === spots(twin)}`),
        );
      });
    },
  },

  'A03-F01': {
    expected:
      'Hovering a word underlines it and sends war-item-hover (also on focus).',
    setup: ({ element, panel }) =>
      log(element, panel('Events'), ['war-item-hover']),
  },
  'A03-F02': {
    expected:
      'Click words to select; Shift or Ctrl extends. The selection is listed.',
    props: select,
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Selected'),
        () => element.selected.join(', ') || 'none',
        ['war-selection-change'],
      ),
  },
  'A03-F03': {
    expected: 'Words that are not selected fade so the selection stands out.',
    props: { ...select, selected: ['design', 'system'] },
  },
  'A03-F04': {
    expected:
      'A tooltip with rank, weight and share, on hover or focus; the text can be replaced.',
    props: {
      tooltipFormat: (m: { label: string; value: number }) =>
        `${m.label}: mentioned ${m.value} times`,
    },
  },
  'A03-F05': {
    expected:
      'The legend names the categories; click an entry to hide that category.',
    props: { legend: 'end' },
  },
  'A03-F06': {
    expected: 'Typing marks matching words.',
    setup: ({ element, doc, target, panel }) => {
      const input = doc.createElement('input');
      input.type = 'search';
      input.placeholder = 'Find a word';
      input.setAttribute('aria-label', 'Find a word');
      target.prepend(input);
      const out = panel('Matches');
      input.addEventListener(
        'input',
        () =>
          (out.textContent = element.search(input.value).join(', ') || 'none'),
      );
    },
  },
  'A03-F07': {
    expected:
      'Right click or Shift+F10 on a word sends war-item-menu (the event is named war-item-menu, not war-word-contextmenu); cancel it to show your own menu.',
    setup: ({ element, panel }) =>
      log(element, panel('Events'), ['war-item-menu']),
  },
  'A03-F08': {
    expected:
      'A word with a link opens it in a new tab; the event can be cancelled to handle it yourself.',
    props: {
      hrefField: 'href',
      data: words
        .slice(0, 10)
        .map((w) => ({ ...w, href: `https://example.org/${w.text}` })),
    },
    setup: ({ element, panel }) =>
      log(element, panel('Events'), ['war-item-click']),
  },
  'A03-F09': {
    expected:
      'A read-only cloud still shows tooltips but cannot be selected or opened.',
    props: { selectionMode: 'multiple' },
    controls: [check('ro', 'Read only', true)],
    from: (v) => ({ readOnly: v.ro }),
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Selected'),
        () => element.selected.join(', ') || 'none',
        ['war-selection-change'],
      ),
  },
  'A03-F10': {
    expected: 'Selected words can be read and cleared from code.',
    props: select,
    setup: ({ element, button, panel }) => {
      watch(
        element,
        panel('Selection'),
        () =>
          element
            .getItems()
            .filter((i: { key: string }) => element.selected.includes(i.key))
            .map((i: { label: string }) => i.label)
            .join(', ') || 'none',
        ['war-selection-change'],
      );
      button('Select two', () => {
        element.select('design');
        element.select('system', true);
      });
      button('Clear', () => element.clearSelection());
    },
  },
  'A03-F11': {
    expected: 'Hover shows an underline, a slight growth or nothing.',
    controls: [
      choice('fx', 'Hover effect', 'scale', ['highlight', 'scale', 'none']),
    ],
    from: (v) => ({ hoverEffect: v.fx }),
  },
  'A03-F12': {
    expected:
      'Another chart or list can light up words here by setting highlightKeys.',
    setup: ({ element, button }) => {
      button('Highlight design', () => (element.highlightKeys = ['design']));
      button(
        'Highlight Code words',
        () =>
          (element.highlightKeys = words
            .filter((w) => w.category === 'Code')
            .map((w) => w.text)),
      );
      button('Clear', () => (element.highlightKeys = []));
    },
  },

  'A04-F01': {
    expected: 'Up and down arrows show the trend of each word.',
    props: { showDelta: true },
  },
  'A04-F02': {
    expected: 'The cloud is a real SVG you can download.',
    props: { exportName: 'word-cloud' },
    setup: ({ element, button, panel }) => {
      button(
        'Preview SVG size',
        async () =>
          (panel('SVG').textContent =
            `${(await element.toSVG()).length} characters`),
      );
      button('Download SVG', () => element.download('svg'));
    },
  },
  'A04-F03': {
    expected: 'A PNG made in the browser, at double resolution.',
    setup: ({ element, button, panel }) => {
      const out = panel('Export');
      button('Download PNG', () =>
        element
          .download('png')
          .catch(() => (out.textContent = 'PNG needs a browser canvas')),
      );
    },
  },
  'A04-F04': {
    expected: 'Words and weights leave as JSON or CSV.',
    setup: ({ element, button, panel }) => {
      const out = panel('Data');
      button(
        'JSON',
        async () =>
          (out.textContent =
            (await element.exportData('json')).slice(0, 300) + '…'),
      );
      button(
        'CSV',
        async () =>
          (out.textContent =
            (await element.exportData('csv')).slice(0, 300) + '…'),
      );
    },
  },
  'A04-F05': {
    expected: 'A function can add a small badge after any word.',
    props: {
      wordDecorator: (w: { value: number }) => (w.value > 80 ? 'top' : ''),
    },
  },
  'A04-F06': {
    expected: 'A function decides each colour.',
    controls: [choice('rule', 'Colour by', 'length', ['value', 'length'])],
    from: (v) => ({
      colorFn:
        v.rule === 'length'
          ? (w: { text: string }) =>
              w.text.length > 7
                ? 'var(--war-color-danger)'
                : 'var(--war-color-info)'
          : (w: { value: number }) =>
              w.value > 60
                ? 'var(--war-color-success)'
                : 'var(--war-color-secondary)',
    }),
  },
  'A04-F08': {
    expected: 'Empty, loading and error states replace the cloud.',
    controls: [
      choice('state', 'State', 'empty', ['data', 'empty', 'loading', 'error']),
    ],
    from: (v) => ({
      data: v.state === 'empty' ? [] : words,
      loading: v.state === 'loading',
      error: v.state === 'error' ? 'Could not load the words' : '',
      emptyText: 'No words yet',
    }),
  },
  'A04-F09': {
    expected:
      'Weight also changes the font weight between a lightest and a boldest value.',
    controls: [
      choice('range', 'Weights', '100-900', ['400-400', '300-700', '100-900']),
    ],
    from: (v) => {
      const [min, max] = String(v.range).split('-').map(Number);
      return { minFontWeight: min, maxFontWeight: max };
    },
  },
  'A04-F10': {
    expected: 'The legend can sit on any side.',
    props: { legend: 'bottom' },
    controls: [
      choice('pos', 'Legend', 'start', ['top', 'bottom', 'start', 'end']),
    ],
    from: (v) => ({ legend: v.pos }),
  },
  'A04-F11': {
    expected: 'Extra fields on a word travel with every event and tooltip.',
    props: {
      tooltipFormat: (m: { label: string; raw: { owner: string } }) =>
        `${m.label}, owner ${m.raw.owner}`,
    },
    setup: ({ element, panel }) => {
      element.addEventListener('war-item-click', (e: Event) => {
        panel('Event raw').textContent = JSON.stringify(
          (e as CustomEvent).detail.raw,
        );
      });
    },
  },

  'A05-F08': {
    expected:
      'A labelled search field; Enter moves focus to the first matching word.',
    setup: ({ element, doc, target, panel }) => {
      const label = doc.createElement('label');
      label.textContent = 'Jump to a word ';
      const input = doc.createElement('input');
      input.type = 'search';
      label.append(input);
      target.prepend(label);
      const out = panel('Focus');
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const [first] = element.search(input.value);
        if (first) element.focusItem(first);
        out.textContent = first ? `focused ${first}` : 'no match';
      });
    },
  },
  'A05-F09': {
    expected:
      'Patterns and the category in the table tell categories apart without colour.',
    props: {
      patterns: true,
      legend: 'bottom',
      table: 'visible',
      palette: 'monochrome',
    },
  },
  'A05-F11': {
    expected:
      'A smallest size keeps words readable; the diagnostics warn about anything smaller.',
    controls: [choice('min', 'Smallest size', '9', ['9', '12', '16'])],
    from: (v) => ({ minFontSize: Number(v.min), maxFontSize: 40 }),
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Diagnostics'),
        () =>
          element
            .getDiagnostics()
            .map((d: { message: string }) => d.message)
            .join('\n') || 'none',
      ),
  },
  'A05-F12': {
    expected:
      'Diagnostics name what would make the cloud hard to use: no accessible name, tiny text, words that did not fit.',
    props: { data: big(80), maxWords: 80, height: 150, minFontSize: 8 },
    controls: [check('named', 'Has an accessible name', false)],
    from: (v) => ({ label: v.named ? 'Words' : '' }),
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('getDiagnostics()'),
        () =>
          element
            .getDiagnostics()
            .map((d: { message: string }) => d.message)
            .join('\n') || 'none',
      ),
  },

  'A06-F03': {
    expected: 'Palettes for categories, ranges, sentiment or one hue.',
    controls: [
      choice('p', 'Palette', 'sentiment', [
        'default',
        'categorical',
        'sequential',
        'sentiment',
        'monochrome',
      ]),
    ],
    from: (v) => ({ palette: v.p, legend: 'bottom' }),
  },
  'A06-F04': {
    expected:
      'Font family and letter spacing come from properties and one token.',
    controls: [
      choice('font', 'Font', 'Georgia, serif', [
        'system-ui, sans-serif',
        'Georgia, serif',
        'ui-monospace, monospace',
      ]),
      choice('ls', 'Letter spacing', '0.04em', ['normal', '0.04em', '0.1em']),
    ],
    from: (v) => ({ fontFamily: v.font }),
    setup: ({ element, values }) =>
      element.style.setProperty(
        '--war-wc-letter-spacing',
        String(values['ls']),
      ),
  },
  'A06-F05': {
    expected: 'Density presets change the space between words.',
    controls: [
      choice('d', 'Density', 'comfortable', [
        'compact',
        'normal',
        'comfortable',
      ]),
    ],
    from: (v) => ({ density: v.d }),
  },
  'A06-F07': {
    expected: 'Plain, bordered, borderless or raised frame.',
    controls: [
      choice('v', 'Frame', 'elevated', [
        'default',
        'bordered',
        'borderless',
        'elevated',
      ]),
    ],
    from: (v) => ({ variant: v.v }),
  },
  'A06-F09': {
    expected:
      'Wide, square and tall aspect ratios, with the shapes of the cloud. Custom outlines are not supported.',
    controls: [
      choice('ratio', 'Aspect ratio', '3:1', ['3:1', '16:9', '1:1']),
      choice('shape', 'Shape', 'ellipse', [
        'rectangle',
        'ellipse',
        'circle',
        'diamond',
      ]),
    ],
    from: (v) => {
      const [a, b] = String(v.ratio).split(':').map(Number);
      const height = 260;
      return {
        width: Math.round((height * a!) / b!),
        height,
        shape: v.shape,
        minFontSize: 10,
        maxFontSize: 36,
      };
    },
  },
  'A06-F10': {
    expected: 'Your own list of angles; each word picks one.',
    controls: [
      choice('a', 'Angles', '-45, 45', [
        '0, 90',
        '-45, 45',
        '-15, 0, 15',
        '90, 270',
      ]),
    ],
    from: (v) => ({
      angles: String(v.a).split(', ').map(Number),
      rotationMode: 'angled',
      rotationProbability: 0.9,
    }),
  },

  'A07-F02': {
    expected:
      'Arabic and Hebrew words are never turned, so connected letters stay joined; Latin words rotate.',
    props: {
      data: [
        ['مرحبا', 80],
        ['شكرا', 60],
        ['שלום', 70],
        ['תודה', 50],
        ['hello', 75],
        ['thanks', 55],
        ['world', 45],
        ['cloud', 40],
      ],
      rotationMode: 'vertical',
      fontFamily: 'system-ui, sans-serif',
    },
  },
  'A07-F03': {
    expected:
      'Words are found with the rules of the language and common words of that language are dropped.',
    controls: [choice('lang', 'Language', 'es', ['en', 'es'])],
    from: (v) => ({
      locale: v.lang,
      corpus: v.lang === 'es' ? prosa : prose,
      removeStopWords: true,
      data: [],
      minFontSize: 14,
    }),
  },
  'A07-F10': {
    expected:
      'One font stack covers Latin, Arabic, Hebrew, Greek and CJK words; it comes from a token.',
    props: {
      data: [
        ['Design', 80],
        ['تصميم', 70],
        ['עיצוב', 60],
        ['Σχέδιο', 50],
        ['设计', 65],
        ['デザイン', 55],
        ['디자인', 45],
      ],
      rotationMode: 'horizontal',
    },
    setup: ({ element }) =>
      element.style.setProperty(
        '--war-wc-font-family',
        "system-ui, 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans Hebrew', 'Noto Sans CJK SC', sans-serif",
      ),
  },
  'A07-F11': {
    expected:
      'In right to left the spiral turns the other way, so the first words settle on the other side.',
    props: { rotationMode: 'horizontal', seed: 5 },
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl'])],
    from: (v) => ({ dir: v.dir }),
    setup: ({ element, panel }) =>
      void watch(element, panel('First words'), () => spots(element)),
  },
  'A07-F12': {
    expected:
      'A sentence about the biggest words in the language of the cloud.',
    controls: [choice('lang', 'Language', 'es', ['en', 'es', 'de'])],
    from: (v) => ({ locale: v.lang }),
    setup: ({ element, panel }) =>
      void watch(element, panel('getSummary()'), () => element.getSummary()),
  },

  'A08-F11': {
    expected:
      'Selecting words in the first cloud highlights them in the second, and the other way round.',
    props: select,
    setup: ({ element, add }) => {
      const other = add({ data: next, ...select });
      const link = (from: ChartElement, to: ChartElement) =>
        from.addEventListener(
          'war-selection-change',
          () => (to.highlightKeys = [...from.selected]),
        );
      link(element, other);
      link(other, element);
    },
  },

  'A02-F02': {
    expected:
      'Turned words are tested by their real outline, so they nest closer than with straight boxes.',
    props: {
      rotationMode: 'angled',
      rotationProbability: 1,
      angles: [-45, 45],
    },
    controls: [choice('mode', 'Collision', 'hull', ['hull', 'box'])],
    from: (v) => ({ collisionMode: v.mode }),
    setup: ({ element, panel }) =>
      void watch(element, panel('getStats()'), () => stats(element)),
  },
  'A04-F07': {
    expected:
      'On paper the cloud prints in system colours without shadows, controls or animation; the panel counts the print rules in its stylesheet and the button opens the print dialog.',
    props: { variant: 'elevated' },
    setup: ({ element, button, panel }) => {
      const out = panel('Print rules');
      void element.updateComplete.then(() => {
        const rules = (element.shadowRoot?.adoptedStyleSheets ?? []).flatMap(
          (sheet: CSSStyleSheet) =>
            [...sheet.cssRules].filter(
              (r) => r instanceof CSSMediaRule && r.conditionText === 'print',
            ),
        );
        out.textContent = `${rules.length} @media print block(s) in the shadow stylesheet`;
      });
      button('Print this page', () => window.print?.());
    },
  },
  'A04-F12': {
    expected:
      'Your own markup goes above the cloud, between header and cloud, and below it.',
    markup:
      '<strong slot="header">Header</strong><button slot="toolbar" type="button">Toolbar action</button><small slot="footer">Footer: source, last 30 days</small>',
  },
  'A06-F11': {
    expected:
      'The legend moves to any side; the header and an empty state take your own content.',
    props: { colorBy: 'category' },
    controls: [
      choice('legend', 'Legend position', 'bottom', [
        'top',
        'bottom',
        'start',
        'end',
      ]),
      check('empty', 'Empty data', false),
    ],
    from: (v) => ({ legend: v.legend, data: v.empty ? [] : words }),
    markup:
      '<strong slot="header">Topics</strong><p slot="empty">No words yet. Add some text.</p>',
  },
  'A06-F12': {
    expected:
      'The cloud keeps its look in the exported SVG and PNG, which come out as a file or as data.',
    setup: ({ element, button, panel }) => {
      const out = panel('Export');
      button('exportSvg()', async () => {
        const svg = await element.exportSvg();
        out.textContent = `${svg.length} characters, starts with ${svg.slice(0, 40)}`;
      });
      button(
        'exportPng({ scale: 2 })',
        () =>
          void element
            .exportPng({ scale: 2 })
            .then((b: Blob) => (out.textContent = `PNG ${b.size} bytes`))
            .catch((e: Error) => (out.textContent = String(e.message))),
      );
    },
  },
  'A08-F02': {
    expected:
      'The React wrapper takes the words as a prop and exposes the element through ref; the same cloud renders here.',
    props: select,
  },
  'A08-F04': {
    expected:
      'The Vue wrapper binds words and options as props and re-renders when they change; the same cloud renders here.',
    props: select,
  },

  'A05-F05': {
    expected:
      'Pastel word colours fail 4.5:1 on white. With enforceContrast they are darkened just enough, keeping their hue, and the ratio readout shows 4.5 or more.',
    props: {
      contrastBackground: 'rgb(255, 255, 255)',
      colorFn: (word: { color?: string }) => word.color ?? '',
      data: [
        { text: 'primary', value: 90, color: '#93c5fd' },
        { text: 'highlight', value: 70, color: '#fde047' },
        { text: 'accent', value: 50, color: '#f9a8d4' },
        { text: 'calm', value: 30, color: '#86efac' },
      ],
    },
    setup: ({ element, button, panel }) => {
      const out = panel('getContrastRatios()');
      const show = () =>
        void element.updateComplete.then(
          () =>
            (out.textContent = element
              .getContrastRatios()
              .map(
                (item: { text: string; ratio: number }) =>
                  `${item.text}: ${item.ratio}`,
              )
              .join('\n')),
        );
      button('enforceContrast off', () => {
        element.enforceContrast = false;
        show();
      });
      button('enforceContrast on', () => {
        element.enforceContrast = true;
        show();
      });
      show();
    },
  },
  'A08-F07': {
    expected:
      'The first cloud takes its locale and theme from the provider; the second overrides the locale and keeps it.',
    setup: ({ element, target, doc, button, panel }) => {
      const provider = doc.createElement('war-ui-config');
      provider.setAttribute('locale', 'es');
      provider.setAttribute('theme', 'light');
      target.append(provider);
      provider.append(element);
      const second = doc.createElement('war-word-cloud');
      second.locale = 'en';
      second.data = words;
      provider.append(second);
      const out = panel('Locale and theme');
      const report = () =>
        (out.textContent = `first: ${element.locale}/${element.theme}, second: ${second.locale}/${second.theme}`);
      for (const locale of ['es', 'fr', 'de'])
        button(`Provider locale: ${locale}`, () => {
          provider.setAttribute('locale', locale);
          void element.updateComplete.then(report);
        });
      button('Provider theme: dark', () => {
        provider.setAttribute('theme', 'dark');
        void element.updateComplete.then(report);
      });
      report();
    },
  },
  'A09-F03': {
    expected:
      'wordAt finds the word under a point through a quadtree, without testing every word.',
    props: {
      data: Array.from({ length: 300 }, (_, i) => ({
        text: `word${i}`,
        value: 300 - i,
      })),
    },
    setup: ({ element, button, panel }) => {
      const out = panel('wordAt()');
      button('Sweep 1,000 points', () => {
        const items = element
          .getLayoutItems()
          .filter((item: { placed: boolean }) => item.placed);
        const started = performance.now();
        let hits = 0;
        for (let i = 0; i < 1000; i++) {
          const item = items[i % items.length]!;
          if (element.wordAt(item.x, item.y)) hits++;
        }
        const micros = ((performance.now() - started) * 1000) / 1000;
        out.textContent = `${hits} hits, ${micros.toFixed(1)} µs per lookup, ${items.length} words`;
      });
    },
  },
  'A09-F10': {
    expected:
      'The driver lists the words, selects one and confirms that no two words overlap.',
    setup: ({ element, button, log }) => {
      button('Run simulated suite', async () => {
        const { createWordCloudDriver } = await import('@warlockcode/warui');
        const driver = createWordCloudDriver(element);
        const first = driver.getVisibleWords()[0] ?? '';
        log(`getVisibleWords(): ${driver.getVisibleWords().length} words`);
        await driver.selectWord(first);
        log(`selectWord("${first}") -> ${driver.getSelectedWords().join()}`);
        log(`hasOverlaps(): ${driver.hasOverlaps()}`);
      });
    },
  },

  'A09-F04': {
    expected:
      'Two clouds with the same seed are identical; a different seed gives another picture.',
    setup: ({ element, add, panel }) => {
      element.seed = 3;
      const same = add({ data: words, seed: 3 });
      const other = add({ data: words, seed: 4 });
      const out = panel('Layouts');
      void Promise.all([
        element.updateComplete,
        same.updateComplete,
        other.updateComplete,
      ]).then(() => {
        out.textContent = `same seed identical: ${spots(element) === spots(same)}\nother seed identical: ${spots(element) === spots(other)}`;
      });
    },
  },
  'A09-F06': {
    expected:
      'A cloud inside a hidden container does not break; it draws correctly when shown.',
    setup: ({ element, button, panel }) => {
      element.style.display = 'none';
      const out = panel('State');
      out.textContent = 'hidden, nothing measured yet';
      button('Show', () => {
        element.style.display = '';
        void element.updateComplete.then(
          () => (out.textContent = `${stats(element).placed} words placed`),
        );
      });
      button('Hide', () => (element.style.display = 'none'));
    },
  },
  'A09-F08': {
    expected:
      'Many clouds on a page share one adopted stylesheet instead of copying their CSS.',
    setup: ({ element, add, panel }) => {
      const others = [
        add({ data: words, height: 120 }),
        add({ data: words, height: 120 }),
      ];
      const out = panel('Stylesheets');
      void Promise.all([
        element.updateComplete,
        ...others.map((o) => o.updateComplete),
      ]).then(() => {
        const sheets = [element, ...others].map(
          (e) => e.shadowRoot!.adoptedStyleSheets,
        );
        out.textContent = `adopted sheets per cloud: ${sheets.map((s) => s.length).join(', ')}\nsame first sheet object: ${sheets.every((s) => s[0] === sheets[0]![0])}`;
      });
    },
  },
};

// Features that are the same behaviour as a shared chart-kit demo.
const alias: Record<string, string> = {
  'A05-F01': 'A07-F01',
  'A05-F02': 'A07-F02',
  'A05-F03': 'A07-F04',
  'A05-F04': 'A07-F08',
  'A05-F06': 'A07-F09',
  'A05-F07': 'A07-F10',
  'A05-F10': 'A07-F07',
  'A06-F01': 'A08-F01',
  'A06-F02': 'A08-F02',
  'A06-F06': 'A08-F05',
  'A06-F08': 'A08-F10',
  'A07-F01': 'A09-F01',
  'A07-F04': 'A09-F03',
  'A07-F06': 'A09-F05',
  'A07-F07': 'A09-F08',
  'A07-F09': 'A09-F10',
  'A08-F01': 'A10-F01',
  'A09-F05': 'A11-F09',
  'A09-F07': 'A11-F04',
  'A09-F09': 'A11-F10',
  'A08-F03': 'A10-F03',
  'A08-F05': 'A10-F05',
  'A08-F08': 'A08-F12',
};
for (const id of Object.keys(alias))
  delete (demos as Record<string, unknown>)[id];

const profile: Omit<ChartProfile, 'titles'> = {
  prefix: 'WORD',
  tag: 'war-word-cloud',
  name: 'WarWordCloud',
  load: () => import('@warlockcode/warui/components/word-cloud/war-word-cloud'),
  base: { data: words, legend: 'none', height: 320 },
  next: { data: next },
  labelled: (list) => ({
    data: list.map((text, i) => ({ text, value: 40 + i * 12 })),
  }),
  large: (count) => ({
    data: big(count),
    maxWords: count,
    height: 420,
    minFontSize: 9,
    maxFontSize: 30,
  }),
};

const own = chartExamples(
  {
    ...profile,
    titles: Object.fromEntries(
      Object.entries(titles).filter(([id]) => !(id in alias)),
    ),
  },
  demos,
);
const commonIds = [...new Set(Object.values(alias))];
const shared = chartExamples(
  { ...profile, titles: Object.fromEntries(commonIds.map((id) => [id, id])) },
  {},
);

export const wordCloudExamples: Record<string, Example> = {
  ...own,
  ...Object.fromEntries(
    Object.entries(alias).map(([id, from]) => [
      id,
      { ...shared[from]!, featureId: `WORD-${id}`, title: titles[id]! },
    ]),
  ),
};
