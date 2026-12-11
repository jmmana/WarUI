import {
  OverlayStack,
  PickerValueAccessor,
  cascadeWinner,
  conformanceReport,
  createReactBinding,
  fromTemporal,
  layeredCss,
  modelModifiersToValueType,
  reactFieldAdapter,
  resolveAppendTo,
  serializeRange,
  serializeWeek,
  toTemporal,
  unlayeredCss,
  vueModelBinding,
} from '@warlockcode/warui';
import type { Harness } from './datetime-example.js';
import type { Feature } from './datetime-feature.js';

export type Action = [label: string, run: () => string];

/** Builds a demo whose buttons each log the result of one pure helper call. */
export function actions(
  title: string,
  behaviour: string,
  list: Action[],
  props: Record<string, unknown> = {},
): Feature {
  return {
    title,
    behaviour,
    props: { defaultValue: '2024-03-15', ...props },
    setup: (h: Harness) => {
      for (const [label, run] of list) h.button(label, () => h.log(run()));
    },
  };
}

const j = (v: unknown) => JSON.stringify(v);
const fakeTemporal = {
  PlainDate: { from: (s: string) => ({ toString: () => s }) },
};

/** Matrix demo for areas whose last features are conformance/test catalogues. */
export function matrix(
  title: string,
  checks: Array<[feature: string, expected: string, observe: () => string]>,
): Feature {
  return actions(
    title,
    'A versioned matrix of expected and observed behaviour, computed live from the helpers of this area. Run it to see pass/fail per row.',
    [
      [
        'Run matrix',
        () => {
          const r = conformanceReport(
            '1.0.0',
            checks.map(([feature, expected, observe]) => ({
              feature,
              expected,
              observed: observe(),
            })),
          );
          return `${r.conformant ? 'conformant' : 'NOT conformant'}: ${r.pass} pass, ${r.fail} fail`;
        },
      ],
    ],
  );
}

const stack = () => {
  const s = new OverlayStack();
  const own = (n: string) => ({ contains: (x: unknown) => x === n });
  s.push({ id: 'calendar', ...own('calendar') });
  s.push({ id: 'year-dropdown', parent: 'calendar', ...own('year-dropdown') });
  return s;
};

export const batch16Demos: Record<string, Feature> = {
  'DATE-A01-F12': actions(
    'Temporal type support',
    'With a host-supplied Temporal the picker converts to and from Temporal.PlainDate. Without one it reports that no polyfill is injected (none is bundled).',
    [
      [
        'To PlainDate',
        () =>
          String(
            fromTemporal(toTemporal('2024-03-15', 'PlainDate', fakeTemporal)),
          ),
      ],
      [
        'Instant without Temporal',
        () => {
          try {
            toTemporal('x', 'Instant', fakeTemporal);
            return 'ok';
          } catch (e) {
            return (e as Error).message;
          }
        },
      ],
    ],
  ),
  'DATE-A01-F22': actions(
    'React binding conventions',
    'value/defaultValue/onValueChange: controlled when value is given, otherwise uncontrolled; a field adapter maps form-library fields.',
    [
      [
        'Uncontrolled change',
        () => {
          const b = createReactBinding({ defaultValue: 'a' });
          b.change('b');
          return `value=${b.value}`;
        },
      ],
      [
        'Controlled change',
        () => {
          const b = createReactBinding({ value: 'a' });
          b.change('b');
          return `value stays ${b.value}`;
        },
      ],
      [
        'Field adapter',
        () =>
          j(
            Object.keys(
              reactFieldAdapter({
                name: 'when',
                value: '',
                onChange: () => undefined,
                onBlur: () => undefined,
              }),
            ),
          ),
      ],
    ],
  ),
  'DATE-A01-F23': actions(
    'Vue v-model binding',
    'modelValue/update:modelValue, named v-models and the .iso/.epoch/.date modifiers choosing valueType.',
    [
      ['v-model.epoch', () => modelModifiersToValueType({ epoch: true })],
      ['v-model:start.date', () => j(vueModelBinding('start', { date: true }))],
    ],
  ),
  'DATE-A01-F24': actions(
    'Angular forms and signals binding',
    'ControlValueAccessor logic: writeValue, onChange, touched and disabled propagation.',
    [
      [
        'Drive accessor',
        () => {
          const a = new PickerValueAccessor<string>(() => undefined);
          const seen: unknown[] = [];
          a.registerOnChange((v) => seen.push(v));
          a.writeValue('2024-03-15');
          a.emit('2024-03-16');
          a.blur();
          a.setDisabledState(true);
          return j({ seen, touched: a.touched, disabled: a.disabled });
        },
      ],
    ],
  ),
  'DATE-A03-F18': actions(
    'Portal or inline rendering',
    'appendTo inline keeps the popup in the card (clipped); body or a container portals it out so it is not clipped.',
    ['inline', 'body', 'container'].map((m): Action => [
      `appendTo ${m}`,
      () =>
        j(resolveAppendTo(m as 'inline', 'document.body', 'custom container')),
    ]),
  ),
  'DATE-A03-F27': actions(
    'Layered sub-overlays within the picker',
    'Escape on the year dropdown closes only the dropdown; clicking inside a child is never an outside click on the calendar.',
    [
      [
        'Escape',
        () => {
          const s = stack();
          const id = s.escape();
          return `closed ${id}, left ${s.ids.join(',')}`;
        },
      ],
      [
        'Click inside dropdown',
        () =>
          `outside of calendar: ${stack().isOutside('calendar', 'year-dropdown')}`,
      ],
      [
        'Click elsewhere',
        () => `dismissed ${stack().outsideClick('page').join(',')}`,
      ],
    ],
  ),
  'DATE-A03-F28': matrix('Overlay conformance matrix', [
    [
      'body portal escapes clipping',
      'true',
      () => String(resolveAppendTo('body', 'b').escapesClipping),
    ],
    [
      'child escape keeps parent',
      'calendar',
      () => {
        const s = stack();
        s.escape();
        return s.ids.join(',');
      },
    ],
  ]),
  'DATE-A04-F26': matrix('Navigation conformance matrix', [
    [
      'week serialization is stable at year edge',
      '2025-W01',
      () => serializeWeek('2024-12-31').week,
    ],
  ]),
  'DATE-A05-F08': actions(
    'Range serialization and partial ranges',
    'Reversed clicks are ordered; with emitPartialRange a half-finished range is emitted with end null.',
    [
      [
        'Reversed clicks',
        () =>
          j(serializeRange({ start: '2024-05-09', end: '2024-05-02' }, false)),
      ],
      [
        'Partial, emit on',
        () => j(serializeRange({ start: '2024-05-02', end: null }, true)),
      ],
      [
        'Partial, emit off',
        () => j(serializeRange({ start: '2024-05-02', end: null }, false)),
      ],
    ],
  ),
  'DATE-A05-F12': actions(
    'Week value serialization',
    'A week serializes as ISO week string plus explicit start and end; the week-year can differ from the calendar year.',
    [
      ['2024-12-30', () => j(serializeWeek('2024-12-30'))],
      ['2021-01-01', () => j(serializeWeek('2021-01-01'))],
      ['Sunday-start week', () => j(serializeWeek('2024-03-15', 0))],
    ],
  ),
  'DATE-A05-F26': matrix('Value serialization matrix', [
    [
      'range reversed',
      '2024-05-02',
      () =>
        serializeRange({ start: '2024-05-09', end: '2024-05-02' }, false)!
          .start!,
    ],
    [
      'partial dropped',
      'null',
      () => String(serializeRange({ start: '2024-05-02', end: null }, false)),
    ],
  ]),
  'DATE-A05-F27': matrix('Form submission matrix', [
    ['week string', '2020-W53', () => serializeWeek('2021-01-01').week],
  ]),
  'DATE-A07-F26': matrix('Time conformance matrix', [
    [
      'react controlled ignores internal state',
      'a',
      () => {
        const b = createReactBinding({ value: 'a' });
        b.change('b');
        return String(b.value);
      },
    ],
  ]),
  'DATE-A09-F28': matrix('Preset conformance matrix', [
    ['vue modifier default', 'iso', () => modelModifiersToValueType(undefined)],
  ]),
  'DATE-A11-F26': matrix('Week settings conformance matrix', [
    [
      'Monday-start week',
      '2024-03-11',
      () => serializeWeek('2024-03-15').start,
    ],
    [
      'Sunday-start week',
      '2024-03-10',
      () => serializeWeek('2024-03-15', 0).start,
    ],
  ]),
  'DATE-A13-F27': matrix('Zones conformance matrix', [
    [
      'temporal needs injection',
      'throws',
      () => {
        try {
          toTemporal('x', 'Instant', undefined);
          return 'ok';
        } catch {
          return 'throws';
        }
      },
    ],
  ]),
  'DATE-A13-F28': matrix('Calendar systems conformance matrix', [
    [
      'temporal string round trip',
      '2024-03-15',
      () => fromTemporal(toTemporal('2024-03-15', 'PlainDate', fakeTemporal)),
    ],
  ]),
  'DATE-A14-F26': matrix('RTL conformance matrix', [
    [
      'portal target is the body',
      'portal',
      () => resolveAppendTo('body', 'b').strategy,
    ],
  ]),
  'DATE-A16-F28': actions(
    'Screen reader test matrix and conformance report',
    'A versioned matrix records expected and observed announcements; untested rows keep the report from claiming conformance.',
    [
      [
        'All observed',
        () =>
          j(
            conformanceReport('1.0.0', [
              {
                feature: 'selection',
                expected: 'Selected',
                observed: 'Selected',
              },
            ]).conformant,
          ),
      ],
      [
        'One untested',
        () =>
          j(
            conformanceReport('1.0.0', [
              { feature: 'selection', expected: 'Selected' },
            ]),
          ),
      ],
    ],
  ),
  'DATE-A17-F27': matrix('Mobile conformance matrix', [
    [
      'inline popup is clipped',
      'false',
      () => String(resolveAppendTo('inline', 'b').escapesClipping),
    ],
  ]),
  'DATE-A18-F26': actions(
    'Cascade layers for predictable overrides',
    'Component CSS ships in @layer war.datepicker so an unlayered app rule wins without !important; the unlayered build removes the wrapper.',
    [
      ['Layered CSS', () => layeredCss('.h{color:var(--c)}')],
      ['Unlayered build', () => unlayeredCss(layeredCss('.h{color:var(--c)}'))],
      [
        'Who wins',
        () =>
          cascadeWinner(
            [
              { source: 'library', layer: 'war.datepicker', value: 'a' },
              { source: 'app', value: 'b' },
            ],
            ['war.datepicker'],
          ),
      ],
    ],
  ),
  'DATE-A18-F27': matrix('Theming conformance matrix', [
    [
      'app beats library layer',
      'app',
      () =>
        cascadeWinner(
          [
            { source: 'library', layer: 'war.datepicker', value: 'a' },
            { source: 'app', value: 'b' },
          ],
          ['war.datepicker'],
        ),
    ],
  ]),
  'DATE-A18-F28': matrix('Styling API matrix', [
    [
      'wrapper round trip',
      '.a{b:c}',
      () => unlayeredCss(layeredCss('.a{b:c}')),
    ],
  ]),
};
