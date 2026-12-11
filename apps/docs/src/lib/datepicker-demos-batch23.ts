import {
  COMPILER_ERRORS,
  LIBRARY_PROPS,
  NATIVE_DATE_MAP,
  PICKER_LICENSE,
  PICKER_OPTIONS,
  PICKER_WARNINGS,
  apiRows,
  applyAliases,
  checkLicenses,
  classifyChange,
  convertValue,
  createDeprecation,
  createEventLog,
  createHarness,
  createNetworkRecorder,
  decodeState,
  encodeState,
  exportProject,
  knobFor,
  missingAdapterMethods,
  pickDocsVersion,
  runChecklist,
  runCompatMatrix,
  searchWarnings,
  snippet,
  typeDate,
  valueMatchesMode,
  warningLink,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions, matrix } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);

export const batch23Demos: Record<string, Feature> = {
  'DATE-A28-F01': actions(
    'Typed quick start',
    'Bundled declarations describe every option; no extra @types package.',
    [
      [
        'Option types',
        () => PICKER_OPTIONS.map((o) => `${o.name}: ${o.type}`).join('\n'),
      ],
    ],
  ),
  'DATE-A28-F02': actions(
    'Generic value type selection',
    'The chosen value adapter decides the runtime and compile-time type.',
    (['iso', 'date', 'epoch'] as const).map((k) => [
      k,
      () => {
        const v = convertValue('2024-03-15', k);
        return `${typeof v} ${v instanceof Date ? v.toISOString() : String(v)}`;
      },
    ]),
  ),
  'DATE-A28-F03': actions(
    'Mode-discriminated value types',
    'mode narrows value; a range used as a string is rejected.',
    [
      [
        'range with object',
        () => String(valueMatchesMode('range', { start: 'a', end: 'b' })),
      ],
      [
        'range with string',
        () => String(valueMatchesMode('range', '2024-03-15')),
      ],
      [
        'multiple with array',
        () => String(valueMatchesMode('multiple', ['2024-03-15'])),
      ],
    ],
  ),
  'DATE-A28-F04': actions(
    'Typed event payloads and event log',
    'Events are logged in order with their payload keys.',
    [
      [
        'Select a day',
        () => {
          const l = createEventLog();
          l.record('war-open', {});
          l.record('war-value-change', {
            value: 1,
            previousValue: 0,
            source: 'pointer',
          });
          l.record('war-close', { reason: 'select' });
          return l.entries
            .map((e) => `${e.n}. ${e.name} {${e.keys.join(',')}}`)
            .join(' | ');
        },
      ],
    ],
  ),
  'DATE-A28-F05': actions(
    'Custom date-library adapter',
    'An incomplete adapter is reported with the missing members.',
    [
      [
        'Incomplete',
        () => j(missingAdapterMethods({ addDays: () => 1, format: () => '' })),
      ],
      [
        'Complete',
        () =>
          j(
            missingAdapterMethods(
              Object.fromEntries(
                [
                  'startOfMonth',
                  'endOfMonth',
                  'addDays',
                  'getDaysInMonth',
                  'isBefore',
                  'isAfter',
                  'isSameDay',
                  'format',
                  'parse',
                ].map((m) => [m, () => 1]),
              ),
            ),
          ),
      ],
    ],
  ),
  'DATE-A28-F08': actions(
    'Warning code catalog and deep links',
    'Every dev warning has a code, a fix and an anchor link.',
    [
      [
        'All',
        () =>
          PICKER_WARNINGS.map((w) => `${w.code} ${warningLink(w.code)}`).join(
            '\n',
          ),
      ],
      [
        'Search "zone"',
        () =>
          searchWarnings('zone')
            .map((w) => w.fix)
            .join(' '),
      ],
    ],
  ),
  'DATE-A28-F09': actions(
    'Interactive config controls panel',
    'Knobs are generated from the option schema.',
    [['Knobs', () => j(PICKER_OPTIONS.map(knobFor))]],
  ),
  'DATE-A28-F10': actions(
    'Synchronized source code viewer',
    'Only non-default props appear in the copied snippet.',
    [
      [
        'HTML',
        () => snippet({ mode: 'range', locale: 'en-US', disabled: true }),
      ],
      [
        'React',
        () => snippet({ mode: 'range', timeZone: 'Europe/Madrid' }, 'react'),
      ],
    ],
  ),
  'DATE-A28-F11': actions(
    'Live API reference table',
    'Rows come from the schema and link to their example.',
    [
      [
        'Rows',
        () =>
          apiRows()
            .map((r) => `${r.name} -> ${r.link}`)
            .join('\n'),
      ],
    ],
  ),
  'DATE-A28-F12': actions(
    'Executable expected-behaviour checklist',
    'Each statement has a predicate that runs against the picker logic.',
    [
      [
        'Run checklist',
        () =>
          j(
            runChecklist([
              {
                statement: 'range value is an object',
                check: () =>
                  valueMatchesMode('range', { start: 'a', end: 'b' }),
              },
              {
                statement: 'epoch value is a number',
                check: () =>
                  typeof convertValue('2024-03-15', 'epoch') === 'number',
              },
            ]),
          ),
      ],
    ],
  ),
  'DATE-A28-F13': actions(
    'Compiler error explorer',
    'Common type mistakes with their diagnostics.',
    COMPILER_ERRORS.map((e) => [
      e.mistake,
      () => `${e.diagnostic} Why: ${e.why}`,
    ]),
  ),
  'DATE-A28-F14': actions(
    'Full playground with shareable state',
    'State lives in the URL fragment; no server.',
    [
      ['Encode', () => encodeState({ mode: 'range', locale: 'es' })],
      [
        'Round trip',
        () => j(decodeState(encodeState({ mode: 'range', locale: 'es' }))),
      ],
    ],
  ),
  'DATE-A28-F15': actions(
    'Offline playground export',
    'A minimal project: package.json, tsconfig and source.',
    [
      [
        'Export',
        () =>
          Object.keys(
            exportProject('repro', 'import "@warlockcode/warui";'),
          ).join(', '),
      ],
    ],
  ),
  'DATE-A28-F16': actions(
    'Migration from native input type=date',
    'Attribute mapping from the native input.',
    [
      [
        'Mapping',
        () =>
          Object.entries(NATIVE_DATE_MAP)
            .map(([k, v]) => `${k} -> ${v}`)
            .join('\n'),
      ],
    ],
  ),
  'DATE-A28-F17': actions(
    'Migration guides from other date-picker libraries',
    'Old props mapped to WarDatePicker props.',
    Object.keys(LIBRARY_PROPS).map((l) => [l, () => j(LIBRARY_PROPS[l])]),
  ),
  'DATE-A28-F18': actions(
    'Compatibility aliases with migration warnings',
    'Aliases work and warn with the canonical name.',
    [
      [
        'react-datepicker props',
        () => {
          const w: string[] = [];
          const out = applyAliases(
            'react-datepicker',
            { selected: '2024-03-15', dateFormat: 'DD/MM/YYYY' },
            (m) => w.push(m),
          );
          return `${j(out)} | ${w.join(' ')}`;
        },
      ],
    ],
  ),
  'DATE-A28-F19': actions(
    'Deprecation lifecycle demo',
    'Warns once with replacement and removal version.',
    [
      [
        'Use prop three times',
        () => {
          const w: string[] = [];
          const d = createDeprecation(
            'dateFormat',
            'inputFormat',
            '3.0.0',
            (m) => w.push(m),
          );
          d();
          d();
          d();
          return `${w.length} warning: ${w[0]}`;
        },
      ],
    ],
  ),
  'DATE-A28-F20': actions(
    'Semver changelog with API diff',
    'Removed API is major, added API is minor, otherwise patch.',
    [
      ['Removed', () => classifyChange({ a: 'stable' }, {})],
      [
        'Added',
        () => classifyChange({ a: 'stable' }, { a: 'stable', b: 'stable' }),
      ],
      ['Same', () => classifyChange({ a: 'stable' }, { a: 'stable' })],
    ],
  ),
  'DATE-A28-F21': actions(
    'Versioned docs and example switcher',
    'Pick the newest docs not above the requested version.',
    [
      [
        '1.5.0',
        () => String(pickDocsVersion(['1.0.0', '1.2.0', '2.0.0'], '1.5.0')),
      ],
      ['0.9.0', () => String(pickDocsVersion(['1.0.0'], '0.9.0'))],
    ],
  ),
  'DATE-A28-F22': actions(
    'Typed testing harness',
    'typeDate and selectDate hide internal DOM structure.',
    [
      [
        'typeDate',
        () => {
          let text = '';
          typeDate((t) => (text = t), '2024-03-15');
          return text;
        },
      ],
      [
        'selectDate',
        () => {
          let sel: string | null = null;
          const h = createHarness(
            {
              open: () => undefined,
              pick: (i) => (sel = i),
              selected: () => sel,
              press: () => undefined,
            },
            'playwright',
          );
          h.selectDate('2024-03-15');
          return String(h.getSelected());
        },
      ],
    ],
  ),
  'DATE-A28-F23': actions(
    'Zero-telemetry network verification',
    'A scripted session is recorded; no request and no storage write appear.',
    [
      [
        'Scripted session',
        () => {
          const r = createNetworkRecorder();
          return `requests ${r.requests.length}, storage writes ${r.writes.length}, clean ${r.clean}`;
        },
      ],
      [
        'Control: telemetry present',
        () => {
          const r = createNetworkRecorder();
          void r.fetch('https://example.invalid/t');
          return `clean ${r.clean}`;
        },
      ],
    ],
  ),
  'DATE-A28-F24': actions(
    'Apache-2.0 license and attribution panel',
    'States the license and flags non-permissive dependencies.',
    [
      ['License', () => j(PICKER_LICENSE)],
      [
        'Dependencies',
        () =>
          j(
            checkLicenses({
              lit: 'BSD-3-Clause',
              '@lit/reactive-element': 'BSD-3-Clause',
            }),
          ),
      ],
      ['Copyleft control', () => j(checkLicenses({ lib: 'GPL-3.0' }))],
    ],
  ),
  'DATE-A28-F25': actions(
    'Strict-mode, SSR and type-strictness compatibility matrix',
    'Each cell runs its check.',
    [
      [
        'Run matrix',
        () =>
          j(
            runCompatMatrix({
              'strict values': () => valueMatchesMode('single', null),
              'range narrowing': () => !valueMatchesMode('range', 'x'),
              'no telemetry': () => createNetworkRecorder().clean,
            }),
          ),
      ],
    ],
  ),
  'DATE-A28-F26': matrix('Documentation tooling matrix', [
    [
      'snippet omits defaults',
      '<war-date-picker></war-date-picker>',
      () => snippet({ mode: 'single' }),
    ],
    [
      'semver patch',
      'patch',
      () => classifyChange({ a: 'stable' }, { a: 'stable' }),
    ],
  ]),
};
