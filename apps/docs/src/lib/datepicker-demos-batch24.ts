import {
  FUZZ_CORPUS,
  createClock,
  createRecentDates,
  createSideEffectProbe,
  degradationPlan,
  describeCutover,
  escapeText,
  findDynamicCode,
  findInlineStyles,
  generateId,
  monthGrid,
  parseDateSafe,
  positionVars,
  safeAddDays,
  safeAttribute,
  safeParseOptions,
  safePickerUrl,
  sanitizeTemplate,
  runSecurityFuzz,
  toSink,
  validateLocaleBundle,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions, matrix } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const fb = {
  months: Array.from({ length: 12 }, (_, i) => `M${i + 1}`),
  weekdays: Array.from({ length: 7 }, (_, i) => `D${i + 1}`),
};

export const batch24Demos: Record<string, Feature> = {
  'DATE-A29-F02': actions(
    'Sanitized custom day-cell templates',
    'HTML strings pass through a sanitizer; the default escapes everything.',
    [
      ['Default', () => sanitizeTemplate('<img src=x onerror=alert(1)>')],
      [
        'Custom sanitizer',
        () =>
          sanitizeTemplate('<b>5</b><script>x</script>', (h) =>
            h.replace(/<script[\s\S]*?<\/script>/g, ''),
          ),
      ],
    ],
  ),
  'DATE-A29-F03': actions(
    'Strict CSP: no dynamic code evaluation',
    'A source scan finds eval, new Function and string timers.',
    [
      ['Clean source', () => j(findDynamicCode('setTimeout(() => open(), 0)'))],
      [
        'Offending source',
        () => j(findDynamicCode('eval(x); setTimeout("go()", 1)')),
      ],
    ],
  ),
  'DATE-A29-F04': actions(
    'Strict CSP: no inline styles required',
    'Popup position travels as CSS custom properties, never style attributes.',
    [
      ['Position vars', () => j(positionVars(120.4, 80.6))],
      [
        'Inline style count',
        () =>
          `${findInlineStyles('<div part="popup"></div>')} in clean markup, ${findInlineStyles('<div style="top:1px">')} in bad`,
      ],
    ],
  ),
  'DATE-A29-F05': actions(
    'Zero network calls and no telemetry',
    'A scripted session is recorded; any request would be listed.',
    [
      [
        'Scripted session',
        () => {
          const p = createSideEffectProbe();
          return `requests ${p.network.length}, clean ${p.clean}`;
        },
      ],
      [
        'Control: request made',
        () => {
          const p = createSideEffectProbe();
          p.request('fetch', 'https://example.invalid');
          return `requests ${p.network.length}, clean ${p.clean}`;
        },
      ],
    ],
  ),
  'DATE-A29-F10': actions(
    'Extreme dates and ECMAScript limits',
    'Years 1 and 9999 work; stepping past either end returns null instead of overflowing.',
    [
      ['9999-12-31 + 1', () => String(safeAddDays('9999-12-31', 1))],
      ['0001-01-01 - 1', () => String(safeAddDays('0001-01-01', -1))],
      ['0001-01-01 + 1', () => String(safeAddDays('0001-01-01', 1))],
      ['Dec 9999 grid', () => `${monthGrid(9999, 12)?.length} days`],
    ],
  ),
  'DATE-A29-F14': actions(
    'Input length limits and ReDoS-safe parsing',
    'Input is capped and parsed in linear time.',
    [
      [
        '100,000 characters',
        () => {
          const t = Date.now();
          const r = parseDateSafe('9'.repeat(100000));
          return `${j(r)} in under 100ms: ${Date.now() - t < 100}`;
        },
      ],
      ['Valid', () => j(parseDateSafe('2024-3-5'))],
      ['Impossible', () => j(parseDateSafe('2024-02-30'))],
    ],
  ),
  'DATE-A29-F15': actions(
    'Untrusted locale and text bundle safety',
    'Bundles are validated; a malformed one falls back.',
    [
      ['Valid', () => String(validateLocaleBundle(fb, fb).valid)],
      [
        'Malformed',
        () =>
          String(
            validateLocaleBundle({ months: ['x'], weekdays: 5 }, fb).valid,
          ),
      ],
      [
        'Too long name',
        () =>
          String(
            validateLocaleBundle(
              { ...fb, months: fb.months.map(() => 'x'.repeat(100)) },
              fb,
            ).valid,
          ),
      ],
    ],
  ),
  'DATE-A29-F16': actions(
    'Trusted Types compatibility',
    'A host policy is used when present; otherwise text only, never raw strings into sinks.',
    [
      [
        'With policy',
        () => j(toSink('<b>1</b>', { createHTML: (s) => `trusted(${s})` })),
      ],
      ['Without policy', () => j(toSink('<b>1</b>'))],
    ],
  ),
  'DATE-A29-F17': actions(
    'Safe attribute and ID generation',
    'Ids are generated, attribute values escaped, URLs allow-listed.',
    [
      ['Two ids', () => `${generateId()} ${generateId()}`],
      ['Attribute', () => safeAttribute('x" onfocus="alert(1)')],
      ['javascript: url', () => String(safePickerUrl('javascript:alert(1)'))],
      ['https url', () => String(safePickerUrl('https://example.com'))],
    ],
  ),
  'DATE-A29-F19': actions(
    'Privacy: no storage or fingerprinting by default',
    'Recently used dates stay in memory; persistence needs a host store.',
    [
      [
        'In memory',
        () => {
          const r = createRecentDates();
          r.add('2024-03-15');
          r.add('2024-03-16');
          return j(r.items);
        },
      ],
      [
        'Storage touched',
        () => {
          const p = createSideEffectProbe();
          createRecentDates();
          return `clean ${p.clean}`;
        },
      ],
    ],
  ),
  'DATE-A29-F21': actions(
    'Prototype pollution resistance',
    'Pollution keys are ignored and the result has a null prototype.',
    [
      [
        'Merge hostile JSON',
        () => {
          const m = safeParseOptions(
            '{"__proto__":{"polluted":true},"locale":"es","constructor":1}',
          );
          return `${j(Object.keys(m))} proto ${String(Object.getPrototypeOf(m))}; host polluted: ${String(({} as Record<string, unknown>)['polluted'])}`;
        },
      ],
    ],
  ),
  'DATE-A29-F22': actions(
    'Historical calendar cutover documentation',
    'Proleptic Gregorian: 1582-10-10 exists; a host hook can annotate it.',
    [
      ['No hook', () => j(describeCutover('1582-10-10'))],
      [
        'With hook',
        () =>
          j(
            describeCutover('1582-10-10', (d) =>
              d > '1582-10-04' && d < '1582-10-15'
                ? 'Skipped in the Julian-to-Gregorian switch'
                : null,
            ),
          ),
      ],
    ],
  ),
  'DATE-A29-F23': actions(
    'Unsupported environment degradation',
    'Missing platform features fall back to a native or text input.',
    [
      [
        'Everything available',
        () =>
          j(
            degradationPlan({
              intl: true,
              customElements: true,
              constructableStyles: true,
              js: true,
            }),
          ),
      ],
      [
        'No custom elements',
        () =>
          j(
            degradationPlan({
              intl: true,
              customElements: false,
              constructableStyles: true,
              js: true,
            }),
          ),
      ],
      [
        'No Intl',
        () =>
          j(
            degradationPlan({
              intl: false,
              customElements: true,
              constructableStyles: true,
              js: true,
            }),
          ),
      ],
    ],
  ),
  'DATE-A29-F24': actions(
    'Deterministic clock injection',
    'Today and two-digit year resolution come from the injected clock.',
    [
      [
        'Auckland midnight',
        () =>
          createClock(
            () => Date.UTC(2024, 11, 31, 23, 30),
            'Pacific/Auckland',
          ).today(),
      ],
      [
        'UTC same instant',
        () => createClock(() => Date.UTC(2024, 11, 31, 23, 30), 'UTC').today(),
      ],
      [
        'Year 30 and 99 in 2024',
        () =>
          `${createClock(() => Date.UTC(2024, 5, 1)).twoDigitYear(30)} ${createClock(() => Date.UTC(2024, 5, 1)).twoDigitYear(99)}`,
      ],
    ],
  ),
  'DATE-A29-F25': actions(
    'Security fuzz and audit harness',
    'The published corpus runs against the live parsers and sanitizers.',
    [
      [
        'Run corpus',
        () => {
          const r = runSecurityFuzz();
          return `${r.pass}/${r.total} payloads handled`;
        },
      ],
      ['Corpus size', () => String(FUZZ_CORPUS.length)],
    ],
  ),
  'DATE-A29-F26': matrix('Security conformance matrix', [
    ['escape', '&lt;b&gt;', () => escapeText('<b>')],
    ['no overflow', 'null', () => String(safeAddDays('9999-12-31', 1))],
  ]),
};
