import {
  apiReference,
  auditExampleHtml,
  createRangeMachine,
  debugSnapshot,
  decodeState,
  dateAdapters,
  diffRanges,
  disallowedLicenses,
  docCoverage,
  encodeState,
  findNetworkCalls,
  firstHydrationMismatch,
  formatEventLine,
  importLineCost,
  isRangeValue,
  migrateOptions,
  migratePairedInputs,
  playgroundUrl,
  rangeOptionDocs,
  runChecklist,
  runCodemod,
  selectAdapter,
  sourceFor,
  suggestOption,
  unknownOptions,
  unsyncedOptions,
  validateOptions,
  warningCatalog,
} from '@warlockcode/warui';
import { toolDemos } from './daterange-tool-demo.js';

const props = {
  selection: 'range',
  display: 'popup',
  showWeekNumbers: true,
  monthsVisible: 2,
};
const known = rangeOptionDocs.map((d) => d.name);

export const rows25 = {
  'DATE-A26-F01': [
    'Typed quick start',
    'The smallest typed snippet.',
    () => sourceFor({ selection: 'range' }, 'react'),
  ],
  'DATE-A26-F02': [
    'Strongly typed range value',
    'The runtime guard behind the type.',
    () => [
      isRangeValue({ start: '2024-03-01' }),
      isRangeValue({ start: 'x' }),
      isRangeValue(3),
    ],
  ],
  'DATE-A26-F03': [
    'Typed event payloads with live log',
    'Each event is logged with its payload type.',
    () => [
      formatEventLine('war-change', { start: '2024-03-01' }),
      formatEventLine('mystery', 1),
    ],
  ],
  'DATE-A26-F04': [
    'Self-documenting options',
    'Documentation coverage across options.',
    () => docCoverage(rangeOptionDocs),
  ],
  'DATE-A26-F05': [
    'Generated API reference',
    'Reference rows and options the docs miss.',
    () => ({
      table: apiReference(rangeOptionDocs).split('\n').length,
      unsynced: unsyncedOptions(rangeOptionDocs, { selection: 1, ghost: 1 }),
    }),
  ],
  'DATE-A26-F06': [
    'Config controls with live source',
    'Props become source text.',
    () => sourceFor(props),
  ],
  'DATE-A26-F07': [
    'Multi-flavor source',
    'The same props in each framework.',
    () =>
      (['html', 'react', 'vue', 'angular', 'svelte', 'solid'] as const).map(
        (f) => sourceFor(props, f),
      ),
  ],
  'DATE-A26-F08': [
    'Open in playground',
    'A link that carries the config.',
    () => playgroundUrl('https://example.com/play', { selection: 'range' }),
  ],
  'DATE-A26-F09': [
    'Shareable deep links',
    'State survives an encode and decode.',
    () => decodeState(encodeState({ selection: 'range', locale: 'de-DE' })),
  ],
  'DATE-A26-F10': [
    'Executable behaviour checklist',
    'Each expectation runs.',
    () =>
      runChecklist([
        {
          label: 'ends ordered',
          check: () => {
            const m = createRangeMachine();
            m.click('2024-03-09');
            m.click('2024-03-02');
            return m.getState().value.start === '2024-03-02';
          },
        },
        {
          label: 'fails safely',
          check: () => {
            throw new Error('x');
          },
        },
      ]),
  ],
  'DATE-A26-F11': [
    'Dev-mode prop validation',
    'Inconsistent options are reported with a code.',
    () =>
      validateOptions({
        min: '2024-05-01',
        max: '2024-04-01',
        rangeLengthMin: 9,
        rangeLengthMax: 3,
      }),
  ],
  'DATE-A26-F12': [
    'Warning code catalog',
    'Every code has a description.',
    () => warningCatalog,
  ],
  'DATE-A26-F13': [
    'Unknown prop suggestions',
    'Typos get a suggestion.',
    () => unknownOptions({ selction: 'range', display: 'x', zzz: 1 }, known),
  ],
  'DATE-A26-F14': [
    'Deprecation warnings',
    'Deprecated options point to the replacement.',
    () => validateOptions({ showWeekNumbers: true }),
  ],
  'DATE-A26-F15': [
    'Debug snapshot',
    'State and phase of a machine.',
    () => {
      const m = createRangeMachine();
      m.click('2024-03-01');
      return debugSnapshot(m);
    },
  ],
  'DATE-A26-F16': [
    'Migrating paired native inputs',
    'Two inputs become one range, in order.',
    () => [
      migratePairedInputs('2024-03-14', '2024-03-11'),
      migratePairedInputs('', '2024-03-11'),
    ],
  ],
  'DATE-A26-F17': [
    'Migrating common picker APIs',
    'Known options are renamed; the rest need review.',
    () =>
      migrateOptions({
        startDate: '2024-03-01',
        minDate: '2024-01-01',
        onWeird: 1,
      }),
  ],
  'DATE-A26-F18': [
    'Typed date adapter selection',
    'Unknown names fall back to native.',
    () => ({
      adapters: dateAdapters,
      picked: [selectAdapter('luxon'), selectAdapter('moment')],
    }),
  ],
  'DATE-A26-F19': [
    'In-browser codemod preview',
    'Source before and after.',
    () => runCodemod('picker({ minDate: a, maxDate: b })').output,
  ],
  'DATE-A26-F20': [
    'Codemod report and review markers',
    'Counts plus TODO markers for manual work.',
    () => runCodemod('picker({ minDate: a })\nconst x = { startDate: s }'),
  ],
  'DATE-A26-F21': [
    'Licensing and zero-telemetry check',
    'No network calls; only permissive licences.',
    () => ({
      network: findNetworkCalls("fetch('/x'); const a = 1;"),
      clean: findNetworkCalls('const a = 1;'),
      licences: disallowedLicenses({ a: 'MIT', b: 'GPL-3.0' }),
    }),
  ],
  'DATE-A26-F22': [
    'Bundle cost inspector',
    'Cost of one import line.',
    () =>
      importLineCost(
        "import { createRangeMachine, createInspector } from 'x'",
        { createRangeMachine: 900, createInspector: 300 },
      ),
  ],
  'DATE-A26-F23': [
    'SSR and hydration diagnostics',
    'Where server and client first differ.',
    () => firstHydrationMismatch('<b>15</b>', '<b>16</b>'),
  ],
  'DATE-A26-F24': [
    'Typed testing utilities',
    'A readable diff between ranges.',
    () =>
      diffRanges(
        { start: '2024-03-01', end: '2024-03-03' },
        { start: '2024-03-01', end: '2024-03-04' },
      ),
  ],
  'DATE-A26-F25': [
    'Example accessibility audit',
    'Problems found in example markup.',
    () =>
      auditExampleHtml(
        '<img src="x"><button></button><input type="text"><div tabindex="3"></div>',
      ),
  ],
} satisfies Record<string, [string, string, () => unknown]>;

const built = toolDemos(rows25);
export const rangeDemos25 = built.demos;
export const rangeRuns25 = built.runs;
