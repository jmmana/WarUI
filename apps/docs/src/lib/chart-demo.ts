/**
 * Live examples shared by the pie, scatter, radar and funnel charts: they all
 * extend one base class, so access, theming, i18n and reliability features are
 * shown the same way for each.
 */
import { choice, check, defineViz, type VizDemo } from './viz-example.js';
import type { Example } from './examples.js';

export { check, choice };

/** The parts of the chart elements the shared demos use. */
export type ChartElement = HTMLElement & {
  updateComplete: Promise<unknown>;
  [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type ChartDemo = Omit<VizDemo<ChartElement>, 'id' | 'title'>;

export interface ChartProfile {
  prefix: string;
  tag: string;
  name: string;
  load: () => Promise<unknown>;
  titles: Record<string, string>;
  /** Properties of a typical chart. */
  base: Record<string, unknown>;
  /** The same chart with other values. */
  next: Record<string, unknown>;
  /** A chart whose labels use the given words, in order. */
  labelled: (words: string[]) => Record<string, unknown>;
  /** Properties giving many records. */
  large: (count: number) => Record<string, unknown>;
}

export const q = (element: ChartElement, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];

export const markKeys = (element: ChartElement): string[] =>
  q(element, '.mark').map((node) => node.dataset['key']!);

export const firstKey = (element: ChartElement): string =>
  markKeys(element)[0] ?? '';

/** Writes a value now and after each of the element's events. */
export function watch(
  element: ChartElement,
  out: HTMLElement,
  value: () => unknown,
  events: string[] = [],
): () => void {
  const refresh = () =>
    void element.updateComplete.then(() => {
      const next = value();
      out.textContent =
        typeof next === 'string' ? next : JSON.stringify(next, null, 1);
    });
  for (const name of events) element.addEventListener(name, refresh);
  refresh();
  return refresh;
}

export function chartExamples(
  profile: ChartProfile,
  own: Record<string, ChartDemo>,
): Record<string, Example> {
  const make = defineViz<ChartElement>({
    tag: profile.tag,
    name: profile.name,
    load: profile.load,
    events: [
      'war-item-click',
      'war-selection-change',
      'war-legend-toggle',
      'war-drill',
      'war-data-error',
    ],
    blazorJson: ['data', 'series', 'colors', 'thresholds', 'frames'],
  });
  const demos = { ...common(profile), ...own };
  return Object.fromEntries(
    Object.entries(demos)
      .filter(([id]) => profile.titles[id])
      .map(([id, demo]) => [
        id,
        make({
          ...demo,
          props: { ...profile.base, ...demo.props },
          id: `${profile.prefix}-${id}`,
          title: profile.titles[id]!,
        }),
      ]),
  );
}

/** A framework page: the element, a state panel and the framework's own way to reach it. */
function framework(name: string, event: string, handle: string): ChartDemo {
  return {
    expected: `${name}: the wrapper takes props, raises ${event} and gives the element through a ${handle}. The panel shows the state the host holds.`,
    props: { selectionMode: 'multiple' },
    controls: [check('controlled', 'Controlled by the host', true)],
    code: `// ${name}: listen with ${event}, reach the element through the ${handle}`,
    setup({ element, button, panel, values }) {
      const controlled = values['controlled'] === true;
      let state: string[] = [];
      const out = panel(`${name} state`);
      const show = () => {
        out.textContent = JSON.stringify({ selected: state, controlled });
      };
      element.addEventListener('war-selection-change', (event) => {
        state = [...(event as CustomEvent).detail.selected];
        show();
      });
      button('Host sets the first two', () => {
        state = markKeys(element).slice(0, 2);
        if (controlled) element.selected = state;
        show();
      });
      button('Host clears', () => {
        state = [];
        if (controlled) element.clearSelection();
        show();
      });
      show();
    },
  };
}

function common(p: ChartProfile): Record<string, ChartDemo> {
  const select = { selectionMode: 'multiple' };
  const keyHelp =
    'Tab to the chart, move with the arrows, Home and End, activate with Enter or Space, clear with Escape.';
  return {
    'A07-F01': {
      expected:
        'The drawing is a named group that says how many items it holds; every mark has its own name.',
      props: { label: 'Quarterly results', description: 'Latest quarter.' },
      setup({ element, panel }) {
        watch(element, panel('Accessible names'), () =>
          [
            q(element, 'svg')[0]!.getAttribute('aria-label'),
            ...q(element, '.mark')
              .slice(0, 5)
              .map(
                (m) =>
                  `${m.getAttribute('role')}: ${m.getAttribute('aria-label')}`,
              ),
          ].join('\n'),
        );
      },
    },
    'A07-F02': {
      expected: keyHelp,
      props: select,
      setup({ element, panel, button }) {
        panel('Keys').textContent =
          'Arrows: next or previous. Home/End: first or last. Enter/Space: select. Shift+arrows: range. Escape: dismiss. Shift+F10: menu.';
        button('Focus the first mark', () =>
          element.focusItem(firstKey(element)),
        );
      },
    },
    'A07-F03': {
      expected:
        'One mark is in the tab order. Focus stays on it when the data updates.',
      setup({ element, button, panel }) {
        const out = panel('Tab stops');
        const read = watch(element, out, () =>
          q(element, '.mark[tabindex="0"]')
            .map((m) => m.dataset['key'])
            .join(),
        );
        button('Focus the second mark', () => {
          element.focusItem(markKeys(element)[1]!);
          read();
        });
        button('Update values', () => {
          Object.assign(element, p.next);
          read();
        });
      },
    },
    'A07-F04': {
      expected:
        'Selecting a mark or hiding a legend entry is announced in a polite live region, mirrored below.',
      props: select,
      setup({ element, button, panel }) {
        const out = panel('Announced');
        const read = watch(
          element,
          out,
          () => q(element, '[aria-live]')[0]!.textContent,
          ['war-selection-change', 'war-legend-toggle'],
        );
        button('Select the first mark', () => {
          element.select(firstKey(element));
          read();
        });
      },
    },
    'A07-F05': {
      expected:
        'The same numbers are available as a real table, always for screen readers and visibly on request.',
      props: { table: 'toggle' },
      controls: [
        choice('table', 'Table', 'toggle', ['toggle', 'visible', 'hidden']),
      ],
      from: (v) => ({ table: v.table }),
    },
    'A07-F06': {
      expected:
        'Each mark is an image, or a toggle button with its pressed state when selection is on.',
      controls: [check('selectable', 'Selectable', true)],
      from: (v) => ({ selectionMode: v.selectable ? 'multiple' : 'none' }),
      setup({ element, panel }) {
        watch(
          element,
          panel('Semantics'),
          () =>
            q(element, '.mark')
              .slice(0, 4)
              .map(
                (m) =>
                  `${m.getAttribute('role')} pressed=${m.getAttribute('aria-pressed')} "${m.getAttribute('aria-label')}"`,
              )
              .join('\n'),
          ['war-selection-change'],
        );
      },
    },
    'A07-F07': {
      expected:
        'Everything the pointer does also has a button here: select, hide and show a tooltip.',
      props: select,
      setup({ element, button }) {
        button('Select first', () => element.select(firstKey(element)));
        button('Show its tooltip', () =>
          element.showTooltip(firstKey(element), true),
        );
        button('Clear', () => {
          element.clearSelection();
          element.hideTooltip();
        });
      },
    },
    'A07-F08': {
      expected:
        'The tooltip appears on focus as well as hover, can be pinned and is dismissed with Escape.',
      props: { pinTooltip: true },
      setup({ element, button }) {
        button('Focus the first mark', () =>
          element.focusItem(firstKey(element)),
        );
      },
    },
    'A07-F09': {
      expected:
        'The high contrast theme and patterns keep marks apart without relying on colour; forced colours add system outlines.',
      controls: [
        check('contrast', 'High contrast', true),
        check('patterns', 'Patterns', true),
      ],
      from: (v) => ({
        theme: v.contrast ? 'high-contrast' : 'light',
        patterns: v.patterns,
      }),
    },
    'A07-F10': {
      expected:
        'With reduced motion in the system, or animation off, values jump to their result.',
      controls: [check('still', 'No animation', true)],
      from: (v) => ({ noAnimation: v.still }),
      setup({ element, button }) {
        button('Update values', () => Object.assign(element, p.next));
      },
    },
    'A07-F11': {
      expected:
        'Larger controls and a narrow container reflow the chart without clipping or sideways scrolling.',
      controls: [
        choice('box', 'Container', '320px', ['320px', '480px', '100%']),
        check('large', 'Large targets', true),
      ],
      setup({ element, values }) {
        element.style.maxInlineSize = String(values['box']);
        if (values['large'])
          element.style.setProperty('--war-chart-target-size', '2.75rem');
      },
    },
    'A07-F12': {
      expected:
        'With a previous period the names and the table say how each value changed.',
      props: { table: 'visible', compareData: p.next['data'] },
      setup({ element, panel }) {
        watch(element, panel('Spoken'), () =>
          q(element, '.mark')
            .slice(0, 4)
            .map((m) => m.getAttribute('aria-label'))
            .join('\n'),
        );
      },
    },
    'A08-F01': {
      expected:
        'Setting --war-chart-* tokens restyles colours, outlines and spacing with no code.',
      controls: [check('custom', 'Custom tokens', true)],
      setup({ element, values }) {
        if (!values['custom']) return;
        const style = element.style;
        style.setProperty('--war-chart-color-1', 'var(--war-color-danger)');
        style.setProperty('--war-chart-color-2', 'var(--war-color-info)');
        style.setProperty('--war-chart-stroke', 'var(--war-color-on-surface)');
        style.setProperty('--war-chart-padding', '1rem');
        style.setProperty(
          '--war-chart-border',
          '1px dashed var(--war-color-border)',
        );
      },
    },
    'A08-F02': {
      expected: 'light, dark and auto switch the whole chart, legend included.',
      controls: [choice('theme', 'Theme', 'dark', ['light', 'dark', 'auto'])],
      from: (v) => ({ theme: v.theme }),
    },
    'A08-F03': {
      expected:
        'The high contrast theme uses stronger foreground and outlines.',
      props: { theme: 'high-contrast' },
    },
    'A08-F04': {
      expected: 'Density changes the type and gaps; height changes the plot.',
      controls: [
        choice('density', 'Density', 'compact', [
          'compact',
          'normal',
          'comfortable',
        ]),
        choice('height', 'Height', '260', ['180', '260', '360']),
      ],
      from: (v) => ({ density: v.density, height: Number(v.height) }),
    },
    'A08-F05': {
      expected:
        'Page CSS reaches the title, legend and marks through ::part().',
      props: { heading: 'Styled through parts' },
      setup({ element, doc, target }) {
        element.classList.add('war-parts-demo');
        const style = doc.createElement('style');
        style.textContent =
          '.war-parts-demo::part(title){text-transform:uppercase}.war-parts-demo::part(legend){border:2px solid var(--war-color-primary);padding:4px}';
        target.append(style);
      },
    },
    'A08-F06': {
      expected:
        'theme, density and loading are reflected as attributes, and a selected mark exposes the mark-selected part.',
      props: { ...select, theme: 'light', density: 'normal' },
      setup({ element, button, panel }) {
        const read = watch(
          element,
          panel('State'),
          () =>
            `${[...element.attributes].map((a) => `${a.name}="${a.value}"`).join(' ')}\nselected parts: ${q(element, '[part~="mark-selected"]').length}`,
          ['war-selection-change'],
        );
        button('Select first', () => element.select(firstKey(element)));
        button('Toggle loading', () => {
          element.loading = !element.loading;
          read();
        });
      },
    },
    'A08-F07': {
      expected: 'One brand colour drives the whole series ramp.',
      controls: [
        choice('brand', 'Brand token', 'primary', [
          'primary',
          'success',
          'danger',
        ]),
      ],
      setup({ element, values }) {
        for (let i = 1; i <= 8; i++)
          element.style.setProperty(
            `--war-chart-color-${i}`,
            `color-mix(in srgb, var(--war-color-${String(values['brand'])}) ${108 - i * 12}%, var(--war-color-surface))`,
          );
      },
    },
    'A08-F08': {
      expected:
        'The default categorical tokens, a custom list, or colours by name.',
      controls: [
        choice('palette', 'Palette', 'list', ['tokens', 'list', 'single']),
      ],
      from: (v) => ({
        colors:
          v.palette === 'list'
            ? [
                'var(--war-color-info)',
                'var(--war-color-secondary)',
                'var(--war-color-success)',
              ]
            : v.palette === 'single'
              ? ['var(--war-color-primary)']
              : undefined,
      }),
    },
    'A08-F09': {
      expected:
        'Type size and title weight come from tokens; numbers use tabular figures and Intl options.',
      props: {
        heading: 'Typography',
        table: 'visible',
        valueFormat: { minimumFractionDigits: 2 },
      },
      setup({ element }) {
        element.style.setProperty('--war-chart-title-size', '1.4rem');
        element.style.setProperty('--war-chart-title-weight', '800');
        element.style.setProperty('--war-chart-label-size', '0.9rem');
      },
    },
    'A08-F10': {
      expected:
        'header, footer and state slots take your own markup; tooltip and legend text take functions.',
      markup:
        '<strong slot="header">Custom header</strong><small slot="footer">Source: internal report</small>',
      props: {
        tooltipFormat: (m: { label: string; value: number }) =>
          `${m.label} → ${m.value}`,
        legendFormat: (label: string, i: number) => `${i + 1}. ${label}`,
      },
    },
    'A08-F11': {
      expected:
        'Tokens set on a wrapper apply to the charts inside it and nowhere else.',
      setup({ element, add, target, doc }) {
        const box = doc.createElement('div');
        box.style.cssText = 'inline-size:20rem';
        box.style.setProperty(
          '--war-chart-color-1',
          'var(--war-color-warning)',
        );
        box.style.setProperty('--war-chart-color-2', 'var(--war-color-danger)');
        target.append(box);
        element.style.inlineSize = '20rem';
        add(p.base, box);
      },
    },
    'A09-F01': {
      expected:
        'In right-to-left the legend, tooltip, table and arrow keys mirror; the drawing mirrors where it has a reading direction.',
      props: { dir: 'rtl', table: 'visible', legend: 'start' },
      controls: [choice('dir', 'Direction', 'rtl', ['rtl', 'ltr'])],
      from: (v) => ({ dir: v.dir }),
    },
    'A09-F02': {
      expected: 'Built-in strings follow the locale and can be replaced.',
      props: { table: 'toggle' },
      controls: [choice('locale', 'Locale', 'es', ['es', 'en', 'custom'])],
      from: (v) =>
        v.locale === 'custom'
          ? { locale: 'en', messages: { showTable: 'See the numbers' } }
          : { locale: v.locale, messages: undefined },
    },
    'A09-F03': {
      expected: 'Separators and grouping follow the locale.',
      props: {
        table: 'visible',
        valueFormat: { minimumFractionDigits: 2 },
      },
      controls: [
        choice('locale', 'Locale', 'de-DE', [
          'de-DE',
          'en-US',
          'fr-FR',
          'en-IN',
        ]),
      ],
      from: (v) => ({ locale: v.locale }),
    },
    'A09-F04': {
      expected:
        'Period labels formatted with the locale calendar drive the time slider.',
      controls: [
        choice('locale', 'Locale', 'en-GB', [
          'en-GB',
          'ja-JP-u-ca-japanese',
          'ar-SA-u-ca-islamic',
          'fa-IR',
        ]),
      ],
      from: (v) => {
        const format = new Intl.DateTimeFormat(String(v.locale), {
          year: 'numeric',
          month: 'long',
        });
        return {
          locale: v.locale,
          frames: [p.base, p.next].map((props, i) => ({
            label: format.format(new Date(2026, i * 6, 1)),
            data: props['data'],
          })),
        };
      },
    },
    'A09-F05': {
      expected:
        'Hebrew, Arabic and Latin labels each keep their own direction next to numbers.',
      props: {
        ...p.labelled(['מכירות 2026', 'التسويق Q3', 'Support (EU)']),
        table: 'visible',
      },
    },
    'A09-F06': {
      expected: 'Digits follow the numbering system of the locale.',
      props: { table: 'visible' },
      controls: [
        choice('locale', 'Locale', 'ar-EG', [
          'ar-EG',
          'hi-IN-u-nu-deva',
          'th-TH-u-nu-thai',
          'en',
        ]),
      ],
      from: (v) => ({ locale: v.locale }),
    },
    'A09-F07': {
      expected: 'The accessible count uses the plural rules of the locale.',
      controls: [choice('locale', 'Locale', 'en', ['en', 'es'])],
      from: (v) => ({ locale: v.locale }),
      setup({ element, panel }) {
        panel('Counts').textContent = [1, 2, 5]
          .map((n) => element.countText(n))
          .join(' · ');
      },
    },
    'A09-F08': {
      expected:
        'Changing the lang of an ancestor reformats the chart without recreating it.',
      props: { table: 'visible', valueFormat: { minimumFractionDigits: 1 } },
      setup({ target, button }) {
        for (const lang of ['de', 'es', 'en'])
          button(`lang=${lang}`, () => target.setAttribute('lang', lang));
      },
    },
    'A09-F09': {
      expected: 'Currency and unit styles are localised by Intl.',
      props: { table: 'visible' },
      controls: [
        choice('kind', 'Format', 'EUR de-DE', [
          'EUR de-DE',
          'USD en-US',
          'JPY ja-JP',
          'km es-ES',
        ]),
      ],
      from: (v) => {
        const [code, locale] = String(v.kind).split(' ');
        return {
          locale,
          valueFormat:
            code === 'km'
              ? { style: 'unit', unit: 'kilometer' }
              : { style: 'currency', currency: code },
        };
      },
    },
    'A09-F10': {
      expected: 'Label order follows the collation of the locale.',
      props: {
        ...p.labelled(['Zebra', 'Äpfel', 'Öl', 'Apfel']),
        sort: 'label',
        table: 'visible',
      },
      controls: [choice('locale', 'Locale', 'de', ['de', 'sv'])],
      from: (v) => ({ locale: v.locale }),
    },
    'A09-F11': {
      expected:
        'Long accented pseudo-strings in a narrow box show that nothing is clipped.',
      props: {
        ...p.labelled([
          '[Ŝàļéš ŕéƥöŕţ ļöñĝ]',
          '[Ṁàŕķéţîñĝ šƥéñď]',
          '[Šûƥƥöŕţ çöšţš]',
        ]),
        table: 'toggle',
        messages: { showTable: '[Šĥöŵ ďàţà ţàƀļé ƥļéàšé]' },
      },
      setup({ element }) {
        element.style.maxInlineSize = '22rem';
      },
    },
    'A08-F12': {
      expected:
        'The token list is plain text for design tools. The chart draws with attributes and the style object only, so a strict style policy needs no unsafe-inline.',
      props: { theme: 'light' },
      setup({ element, button, panel }) {
        const out = panel('Tokens');
        button('Export tokens', async () => {
          out.textContent = await element.exportTokens();
        });
        panel('Policy').textContent =
          "Content-Security-Policy: style-src 'self' 'nonce-…'; set element.nonce when your page uses a nonce.";
      },
    },
    'A09-F12': {
      expected:
        'Labels and legend follow the writing mode; tall scripts get room through the line height and nothing is clipped.',
      props: { writingMode: 'vertical-rl', lineHeight: 1.6 },
      controls: [
        choice('mode', 'Writing mode', 'vertical-rl', [
          'horizontal-tb',
          'vertical-rl',
          'vertical-lr',
        ]),
        choice('line', 'Line height', '1.6', ['1', '1.6', '2.2']),
      ],
      from: (v) => ({ writingMode: v.mode, lineHeight: Number(v.line) }),
      setup({ element, panel }) {
        watch(element, panel('Applied'), () => ({
          writingMode: element.getAttribute('writing-mode'),
          lineHeight: element.style.getPropertyValue('--war-chart-line-height'),
        }));
      },
    },
    'A10-F02': framework('React', 'onSelectionChange', 'ref'),
    'A10-F03': framework('Angular', '(selectionChange)', 'template reference'),
    'A10-F04': framework('Vue', '@selection-change', 'ref'),
    'A10-F05': framework('Blazor', 'OnSelectionChange', 'ElementReference'),
    'A10-F07': {
      expected:
        'The static first view is the chart as plain SVG, readable without scripts; the live chart with the same data and locale draws the same labels and numbers.',
      props: { locale: 'en', table: 'visible' },
      controls: [choice('locale', 'Locale', 'en', ['en', 'es', 'de'])],
      from: (v) => ({ locale: v.locale }),
      setup({ element, doc, target, panel, values }) {
        const out = panel('Comparison');
        const first = doc.createElement('div');
        first.setAttribute('role', 'group');
        first.setAttribute('aria-label', 'Static first view');
        first.style.inlineSize = '100%';
        void (async () => {
          const copy = element.cloneNode() as ChartElement;
          Object.assign(copy, {
            data: element.data,
            locale: values['locale'],
            noAnimation: true,
          });
          copy.style.position = 'absolute';
          copy.style.visibility = 'hidden';
          target.append(copy);
          await copy.updateComplete;
          first.innerHTML = await copy.toSVG();
          copy.remove();
          await element.whenIdle();
          const words = (root: ParentNode) =>
            [...root.querySelectorAll('text')]
              .map((t) => t.textContent!.trim())
              .join('|');
          const server = words(first);
          const client = words(element.shadowRoot!);
          out.textContent = `static: ${server}\nclient: ${client}\nmatch: ${server === client}`;
        })();
        target.append(first);
      },
    },
    'A10-F12': {
      expected:
        'The helper sets data, selects, toggles and reads state through the public API only, and logs each call.',
      props: select,
      controls: [
        choice('framework', 'Handle from', 'react', [
          'html',
          'react',
          'angular',
          'vue',
          'blazor',
        ]),
      ],
      code: "import { warChartTestUtils } from '@warlockcode/warui';\nconst utils = warChartTestUtils('react');\nawait utils.interact({ current: element }, 'select');",
      setup({ element, button, log, panel, values }) {
        const name = String(values['framework']) as
          'html' | 'react' | 'angular' | 'vue' | 'blazor';
        const handle = {
          html: element,
          react: { current: element },
          angular: { nativeElement: element },
          vue: { value: element },
          blazor: { element },
        }[name];
        const out = panel('State');
        const show = () => {
          const state = element.getState();
          out.textContent = JSON.stringify({
            selected: state.selected,
            hidden: state.hidden,
          });
        };
        const call = async (label: string, run: () => Promise<void>) => {
          await run();
          log(`${name}: ${label}`);
          show();
        };
        void import('@warlockcode/warui/components/chart-kit/chart-test-utils').then(
          ({ warChartTestUtils }) => {
            const utils = warChartTestUtils(name);
            button('setData', () =>
              call('setData(2 records)', () =>
                utils.setData(handle as never, [
                  { label: 'Alpha', value: 3 },
                  { label: 'Beta', value: 5 },
                ]),
              ),
            );
            button('interact: select', () =>
              call('interact(select)', () =>
                utils.interact(handle as never, 'select'),
              ),
            );
            button('interact: toggle', () =>
              call('interact(toggle)', () =>
                utils.interact(handle as never, 'toggle'),
              ),
            );
            button('interact: clear', () =>
              call('interact(clear)', () =>
                utils.interact(handle as never, 'clear'),
              ),
            );
          },
        );
        show();
      },
    },
    'A11-F06': {
      expected:
        'With lazy on, the export code is imported when you first use it and a placeholder shows meanwhile; with it off it is loaded at once.',
      controls: [check('lazy', 'Lazy', true)],
      from: (v) => ({ lazy: v.lazy }),
      setup({ element, button, panel }) {
        const out = panel('Loaded features');
        const show = () => {
          out.textContent = `[${element.loadedFeatures.join(', ')}]`;
        };
        element.addEventListener('war-feature-error', show);
        const size = panel('Export');
        button('Export PNG (loads the export code)', async () => {
          const blob = await element.toPNG().catch(() => undefined);
          size.textContent = blob ? `PNG, ${blob.size} bytes` : 'failed';
          show();
        });
        show();
        setTimeout(show, 300);
      },
    },
    'A10-F01': {
      expected: 'One element, a data property and DOM events.',
      props: select,
      code: "element.addEventListener('war-selection-change', (e) => console.log(e.detail));",
    },
    'A10-F06': {
      expected: 'The selection can feed a form field and be restored from it.',
      props: select,
      setup({ element, doc, target, button }) {
        const form = doc.createElement('form');
        const input = doc.createElement('input');
        input.name = 'selected';
        input.setAttribute('aria-label', 'Selected keys');
        input.readOnly = true;
        form.append(input);
        target.append(form);
        element.addEventListener('war-selection-change', () => {
          input.value = element.selected.join(',');
        });
        button('Select first', () => element.select(firstKey(element)));
        button('Reset', () => element.clearSelection());
      },
    },
    'A10-F08': {
      expected: 'Methods and event details return plain typed objects.',
      props: select,
      setup({ element, panel }) {
        watch(
          element,
          panel('getItems()'),
          () => element.getItems().slice(0, 3),
          ['war-legend-toggle'],
        );
      },
    },
    'A10-F09': {
      expected:
        'Any record shape is mapped with field paths or a short adapter function.',
      controls: [choice('shape', 'Source', 'adapter', ['adapter', 'original'])],
      setup({ element, values, panel }) {
        if (values['shape'] !== 'adapter') return;
        const rows = element.getItems();
        element.labelField = 'meta.name';
        element.data = rows.map(
          (r: { label: string; raw: Record<string, unknown> }) => ({
            ...r.raw,
            meta: { name: `api:${r.label}` },
          }),
        );
        panel('Mapping').textContent = 'labelField="meta.name"';
      },
    },
    'A10-F10': {
      expected:
        'The chart keeps its styles and events when moved into another shadow root.',
      props: select,
      setup({ element, doc, target, button }) {
        const host = doc.createElement('div');
        host.style.inlineSize = '100%';
        target.append(host);
        const root = host.attachShadow({ mode: 'open' });
        button('Move into a shadow root', () => root.append(element));
        button('Move back', () => target.prepend(element));
      },
    },
    'A10-F11': {
      expected:
        'The component module is imported only when the button is pressed; the tag then upgrades.',
      setup({ element, button, panel }) {
        const out = panel('Module');
        out.textContent = 'not requested yet by this button';
        button('Import the module', async () => {
          await p.load();
          out.textContent = `${element.localName} defined: ${!!customElements.get(element.localName)}`;
        });
      },
    },
    'A11-F01': {
      expected: 'The panel reports the time of one full re-render.',
      setup({ element, button, panel }) {
        const out = panel('Cost');
        button('Measure an update', async () => {
          const start = performance.now();
          Object.assign(element, p.next);
          await element.updateComplete;
          out.textContent = `${(performance.now() - start).toFixed(1)} ms`;
        });
      },
    },
    'A11-F02': {
      expected:
        'Hundreds of records stay usable; one mark is in the tab order.',
      props: { ...p.large(400), legend: 'none' },
      setup({ element, panel }) {
        watch(
          element,
          panel('Marks'),
          () => `${q(element, '.mark').length} marks`,
        );
      },
    },
    'A11-F03': {
      expected:
        'New values move from the old ones; mark nodes are reused, not recreated.',
      props: { duration: 600 },
      setup({ element, button, panel }) {
        const out = panel('Reuse');
        let flip = false;
        button('Update values', async () => {
          const before = q(element, '.mark')[0];
          flip = !flip;
          Object.assign(element, flip ? p.next : p.base);
          await element.whenIdle();
          out.textContent = `first node reused: ${before === q(element, '.mark')[0]}`;
        });
      },
    },
    'A11-F04': {
      expected:
        'Removing the chart stops timers, observers and pending requests; mounting again works.',
      setup({ element, target, button, panel }) {
        const out = panel('Lifecycle');
        button('Remove', () => {
          element.remove();
          out.textContent = `connected: ${element.isConnected}`;
        });
        button('Mount again', () => {
          target.append(element);
          out.textContent = `connected: ${element.isConnected}`;
        });
      },
    },
    'A11-F05': {
      expected: 'Twelve independent charts on one page.',
      props: { height: 140, legend: 'none' },
      setup({ element, add }) {
        element.style.inlineSize = '11rem';
        for (let i = 0; i < 11; i++)
          add({ ...p.base, height: 140, legend: 'none' }).style.inlineSize =
            '11rem';
      },
    },
    'A11-F07': {
      expected: 'A failing source shows an error with a retry that recovers.',
      setup({ element }) {
        let tries = 0;
        element.source = async () => {
          if (tries++ === 0) throw new Error('offline');
          return p.base['data'] as unknown[];
        };
      },
    },
    'A11-F08': {
      expected:
        'Loading, empty, error and invalid data each have their own state.',
      controls: [
        choice('state', 'State', 'empty', [
          'empty',
          'loading',
          'error',
          'invalid',
          'data',
        ]),
      ],
      from: (v) => ({
        loading: v.state === 'loading',
        error: v.state === 'error' ? 'The server did not answer' : '',
        data:
          v.state === 'empty'
            ? []
            : v.state === 'invalid'
              ? [{ label: 'a', value: 'not a number' }]
              : p.base['data'],
        ...(v.state === 'empty' || v.state === 'invalid'
          ? { series: undefined }
          : {}),
      }),
    },
    'A11-F09': {
      expected: 'The drawing follows the width of its container.',
      setup({ element, button }) {
        for (const width of ['18rem', '30rem', '100%'])
          button(width, () => {
            element.style.maxInlineSize = width;
          });
      },
    },
    'A11-F10': {
      expected: 'data-testid, data-key and part names stay stable for tests.',
      setup({ element, panel }) {
        watch(element, panel('Hooks'), () =>
          q(element, '[data-testid="mark"]')
            .slice(0, 5)
            .map((m) => `[data-testid=mark][data-key="${m.dataset['key']}"]`)
            .join('\n'),
        );
      },
    },
    'A11-F11': {
      expected:
        'Without animation the same input gives the same markup every time.',
      props: { noAnimation: true },
      setup({ element, add, panel }) {
        const other = add({ ...p.base, noAnimation: true });
        const shape = (e: ChartElement) =>
          q(e, '.shape')
            .map((s) => s.getAttribute('d') ?? s.outerHTML.length)
            .join();
        const out = panel('Comparison');
        void Promise.all([element.updateComplete, other.updateComplete]).then(
          () => {
            out.textContent = `identical geometry: ${shape(element) === shape(other)}`;
          },
        );
      },
    },
    'A11-F12': {
      expected:
        'The SVG snapshot and the item dump are what a visual or diagnostic check compares.',
      props: { noAnimation: true },
      setup({ element, button, panel }) {
        const out = panel('Diagnostics');
        button('Snapshot', async () => {
          out.textContent = `SVG ${(await element.toSVG()).length} characters\n${JSON.stringify(element.getState())}`;
        });
      },
    },
  };
}
