import {
  STYLE_PARTS,
  apiManifest,
  changeEventName,
  changePayload,
  classProp,
  createBindable,
  createFormParticipant,
  createHandle,
  createModelSignal,
  createRegistry,
  cssPart,
  dayTemplateKind,
  diagnose,
  hydrationSnapshot,
  normalizeValue,
  optionName,
  parityMatrix,
  parseValue,
  readProp,
  renderClosedMarkup,
  renderDay,
  renderDeclarativeShadow,
  runScenario,
  serializableProps,
  shouldPreload,
  todayHighlight,
  todayIn,
  warDateDisabledDays,
  warDateMax,
  warDateMin,
} from '@warlockcode/warui';
import type { Framework } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions, matrix } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const FW: Framework[] = ['react', 'vue', 'angular', 'svelte', 'solid', 'wc'];

export const batch20Demos: Record<string, Feature> = {
  'DATE-A25-F01': actions(
    'Framework-agnostic Web Component baseline',
    'The custom element works in plain HTML; every adapter wraps it. Value flows as an ISO string.',
    [
      [
        'Normalised event',
        () =>
          j(
            changePayload({
              value: '2024-03-15',
              previousValue: null,
              source: 'pointer',
              reason: 'select',
            }),
          ),
      ],
      [
        'Change event per framework',
        () => j(Object.fromEntries(FW.map((f) => [f, changeEventName(f)]))),
      ],
    ],
  ),
  'DATE-A25-F03': actions(
    'Vue 3 adapter with v-model',
    'modelValue and update:modelValue; props kebab-case in templates.',
    [
      ['Prop name', () => optionName('minDate', 'vue')],
      ['Change event', () => changeEventName('vue')],
    ],
  ),
  'DATE-A25-F04': actions(
    'Angular adapter with template-driven forms',
    'ControlValueAccessor-style inputs and the (dateChange) output.',
    [
      [
        'Input and output',
        () =>
          `${optionName('minDate', 'angular')} ${changeEventName('angular')}`,
      ],
    ],
  ),
  'DATE-A25-F05': actions(
    'Svelte adapter with two-way binding',
    'bind:value and bind:open cells notify on assignment.',
    [
      [
        'bind:value',
        () => {
          const seen: string[] = [];
          const b = createBindable('2024-03-15', (v) => seen.push(v));
          b.value = '2024-03-16';
          return `${b.value} notified ${seen.length}x`;
        },
      ],
      ['Prop spelling', () => optionName('value', 'svelte')],
    ],
  ),
  'DATE-A25-F06': actions(
    'SolidJS adapter with signals',
    'Props may be accessors and are read lazily, never destructured.',
    [
      ['Accessor prop', () => String(readProp(() => '2024-03-15'))],
      ['Plain prop', () => String(readProp('2024-03-15'))],
    ],
  ),
  'DATE-A25-F07': actions(
    'Time-zone-safe value contract across adapters',
    'ISO date-only strings by default; Date objects are UTC midnight so the day never shifts.',
    [
      [
        'As Date',
        () =>
          String((normalizeValue('2024-03-15', 'date') as Date).toISOString()),
      ],
      [
        'Round trip',
        () => String(parseValue(normalizeValue('2024-03-15', 'date'))),
      ],
    ],
  ),
  'DATE-A25-F08': actions(
    'Normalized event payloads with framework-idiomatic names',
    'One payload shape, six spellings of the change event.',
    [
      [
        'Payload',
        () =>
          j(
            changePayload({
              value: null,
              previousValue: '2024-03-15',
              source: 'keyboard',
              reason: 'clear',
            }),
          ),
      ],
      ['Names', () => j(FW.map(changeEventName))],
    ],
  ),
  'DATE-A25-F09': actions(
    'Idiomatic API naming explorer',
    'A manifest maps each canonical option to its per-framework spelling.',
    [
      ['minDate everywhere', () => j(apiManifest(['minDate']).minDate)],
      [
        'Whole manifest',
        () =>
          `${Object.keys(apiManifest(['value', 'minDate', 'timeZone'])).length} options x ${FW.length} frameworks`,
      ],
    ],
  ),
  'DATE-A25-F10': actions(
    'Imperative handle via framework refs',
    'open, close, focus, clear and navigateTo behave the same behind every ref mechanism.',
    [
      [
        'Drive handle',
        () => {
          const t = {
            open: false,
            value: '2024-03-15' as string | null,
            month: '2024-03',
            focused: false,
          };
          const h = createHandle(t);
          h.open();
          h.navigateTo('2024-09');
          h.clear();
          return j(t);
        },
      ],
    ],
  ),
  'DATE-A25-F11': actions(
    'Custom day cell templating per framework',
    'Each framework uses its native composition model for day cells.',
    [
      [
        'Mechanisms',
        () => j(Object.fromEntries(FW.map((f) => [f, dayTemplateKind(f)]))),
      ],
      [
        'Template',
        () =>
          renderDay(
            { iso: '2024-03-15', day: 15, selected: true, disabled: false },
            (c) => `[${c.day}${c.selected ? '*' : ''}]`,
          ),
      ],
    ],
  ),
  'DATE-A25-F12': actions(
    'Styling hooks: class passthrough, CSS parts and tokens',
    'Class props are forwarded and shadow internals are reachable through ::part.',
    [
      [
        'Class prop',
        () => j(Object.fromEntries(FW.map((f) => [f, classProp(f)]))),
      ],
      ['Parts', () => STYLE_PARTS.map(cssPart).join(' ')],
    ],
  ),
  'DATE-A25-F13': actions(
    'Native form participation via form-associated element',
    'Submits its value, resets to the default and reports validity.',
    [
      [
        'Cleared required',
        () => {
          const p = createFormParticipant('when', '2024-01-01', true);
          p.set(null);
          return j({ data: p.formData, validity: p.validity });
        },
      ],
      [
        'Reset',
        () => {
          const p = createFormParticipant('when', '2024-01-01', true);
          p.set(null);
          p.reset();
          return j(p.formData);
        },
      ],
    ],
  ),
  'DATE-A25-F14': actions(
    'Angular reactive forms with typed FormControl',
    'Validators warDateMin, warDateMax and warDateDisabledDays return typed errors.',
    [
      ['Below min', () => j(warDateMin('2024-02-01')('2024-01-15'))],
      ['Above max', () => j(warDateMax('2024-02-01')('2024-03-15'))],
      ['Sunday disabled', () => j(warDateDisabledDays([0])('2024-03-17'))],
      ['Valid', () => j(warDateMin('2024-02-01')('2024-03-15'))],
    ],
  ),
  'DATE-A25-F15': actions(
    'Angular signals: input(), model() and output()',
    'model() is a callable signal with set for two-way binding.',
    [
      [
        'model signal',
        () => {
          const s = createModelSignal<string | null>(null);
          s.set('2024-03-15');
          return String(s());
        },
      ],
    ],
  ),
  'DATE-A25-F16': actions(
    'Deterministic SSR markup',
    'Closed markup depends only on props, so server and client render identical HTML.',
    [
      [
        'Render twice',
        () => {
          const a = renderClosedMarkup({
            value: '2024-03-15',
            locale: 'en-US',
          });
          return a ===
            renderClosedMarkup({ value: '2024-03-15', locale: 'en-US' })
            ? `identical: ${a}`
            : 'MISMATCH';
        },
      ],
    ],
  ),
  'DATE-A25-F17': actions(
    'Explicit timeZone prop to prevent hydration mismatch',
    'Today is computed in the explicit zone, not the runtime zone.',
    [
      [
        'Auckland vs UTC',
        () =>
          `UTC ${todayIn('UTC', Date.UTC(2024, 2, 15, 23))}, Auckland ${todayIn('Pacific/Auckland', Date.UTC(2024, 2, 15, 23))}`,
      ],
    ],
  ),
  'DATE-A25-F18': actions(
    "Hydration-safe 'today' via referenceDate and deferred highlight",
    'Without a server reference the highlight waits for mount.',
    [
      [
        'Before mount',
        () => String(todayHighlight(undefined, false, '2024-03-15')),
      ],
      [
        'After mount',
        () => String(todayHighlight(undefined, true, '2024-03-15')),
      ],
      [
        'Server reference',
        () => String(todayHighlight('2024-03-14', false, '2024-03-15')),
      ],
    ],
  ),
  'DATE-A25-F19': actions(
    'Locale and week-start hydration consistency',
    'Locale and first day come from props, so labels match on server and client.',
    [
      ['en-US Sunday', () => hydrationSnapshot('en-US', 0).weekdays.join(' ')],
      ['de-DE Monday', () => hydrationSnapshot('de-DE', 1).weekdays.join(' ')],
    ],
  ),
  'DATE-A25-F20': actions(
    'React Server Components boundary',
    'Only serializable props may cross from a Server Component.',
    [
      [
        'With function and Date',
        () =>
          j(
            serializableProps({
              value: '2024-03-15',
              onChange: () => undefined,
              min: new Date(),
            }),
          ),
      ],
      [
        'Clean props',
        () => j(serializableProps({ value: '2024-03-15', locale: 'en' })),
      ],
    ],
  ),
  'DATE-A25-F21': actions(
    'Declarative Shadow DOM and progressive enhancement',
    'Server markup carries a shadow template and a native date input fallback.',
    [
      [
        'Render',
        () =>
          renderDeclarativeShadow(
            'war-date-picker',
            '<div part="input"></div>',
            ':host{display:block}',
            '2024-03-15',
          ),
      ],
    ],
  ),
  'DATE-A25-F22': actions(
    'Lazy-loaded calendar popup per adapter',
    'preload intent loads on hover or focus; open always loads.',
    [
      ['intent + hover', () => String(shouldPreload('intent', 'hover'))],
      ['none + focus', () => String(shouldPreload('none', 'focus'))],
      ['none + open', () => String(shouldPreload('none', 'open'))],
    ],
  ),
  'DATE-A25-F23': actions(
    'Development-mode adapter diagnostics',
    'Actionable warnings for adapter misuse.',
    [
      ['SSR without zone', () => j(diagnose({ ssr: true }).map((d) => d.code))],
      [
        'Controlled switch',
        () =>
          j(
            diagnose({ wasControlled: false, isControlled: true }).map(
              (d) => d.code,
            ),
          ),
      ],
      [
        'Date to RSC',
        () =>
          j(diagnose({ propsFromRsc: { min: new Date() } }).map((d) => d.code)),
      ],
    ],
  ),
  'DATE-A25-F24': actions(
    'Live feature parity matrix',
    'Per-feature status per adapter, with gaps listed.',
    [
      [
        'Matrix',
        () =>
          j(
            parityMatrix({
              'range selection': {
                react: true,
                vue: true,
                angular: true,
                svelte: true,
                solid: true,
                wc: true,
              },
              'day templates': { react: true, vue: true, angular: false },
            }).gaps.slice(0, 4),
          ),
      ],
    ],
  ),
  'DATE-A25-F25': actions(
    'Cross-adapter conformance runner',
    'One scripted scenario runs against several adapters and their outputs are compared.',
    [
      [
        'All agree',
        () =>
          j(
            runScenario(
              { react: (s) => s.toUpperCase(), vue: (s) => s.toUpperCase() },
              ['open', 'select'],
            ).equal,
          ),
      ],
      [
        'One diverges',
        () =>
          j(
            runScenario({ react: (s) => s, vue: (s) => `${s}!` }, ['open'])
              .mismatched,
          ),
      ],
    ],
  ),
  'DATE-A25-F26': actions(
    'Multiple versions and micro-frontend coexistence',
    'Tag prefixes let two versions coexist; redefining one tag with another version fails.',
    [
      [
        'Two prefixes',
        () => {
          const r = createRegistry();
          r.define('war', '1.0');
          r.define('mf2', '2.0');
          return r.tags.join(', ');
        },
      ],
      [
        'Conflict',
        () => {
          const r = createRegistry();
          r.define('war', '1.0');
          try {
            r.define('war', '2.0');
            return 'ok';
          } catch (e) {
            return (e as Error).message;
          }
        },
      ],
    ],
  ),
  'DATE-A25-F27': matrix('Adapter contract matrix', [
    ['vue event', '@change', () => changeEventName('vue')],
    [
      'iso round trip',
      '2024-03-15',
      () => String(parseValue(normalizeValue('2024-03-15', 'date'))),
    ],
  ]),
};
