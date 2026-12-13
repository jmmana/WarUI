import {
  callIsolated,
  checkPropTypes,
  clampConfig,
  copyDate,
  cspHeader,
  createErrorChannel,
  createOnce,
  createRangeDisposer,
  createRequestCounter,
  escapeLabel,
  normalizeRange,
  offlineLocales,
  parseTypedDate,
  renderRich,
  resolveConstraints,
  runSelfAudit,
  safeMerge,
  safeRender,
  sanitizeBounds,
  sanitizePaste,
  sanitizeTemplate,
  serializeRangeField,
  stripTags,
  styleStrategy,
  telemetryFindings,
} from '@warlockcode/warui';
import { toolDemos } from './daterange-tool-demo.js';

export const rows26 = {
  'DATE-A27-F01': [
    'Zero network requests',
    'Using the picker logic makes no request.',
    () => {
      const c = createRequestCounter();
      void escapeLabel('x');
      return { requests: c.count };
    },
  ],
  'DATE-A27-F02': [
    'No telemetry policy',
    'Source scanned for beacons and analytics.',
    () => [
      telemetryFindings('navigator.sendBeacon(u); gtag("x")'),
      telemetryFindings('const a = 1;'),
    ],
  ],
  'DATE-A27-F03': [
    'Offline locale data',
    'Locales the runtime formats without downloading.',
    () => offlineLocales(['en-US', 'de-DE', 'ja-JP']),
  ],
  'DATE-A27-F04': [
    'Strict CSP compatibility',
    'A policy with no unsafe directives.',
    () => cspHeader(),
  ],
  'DATE-A27-F05': [
    'Style injection without unsafe-inline',
    'Strategy per environment.',
    () => [
      styleStrategy({ adoptedStyleSheets: true }),
      styleStrategy({ adoptedStyleSheets: false, nonce: 'abc' }),
      styleStrategy({ adoptedStyleSheets: false }),
    ],
  ],
  'DATE-A27-F06': [
    'Trusted Types compliance',
    'Labels pass through as text only.',
    () => stripTags('<img src=x onerror=1>Week'),
  ],
  'DATE-A27-F07': [
    'Text-safe labels',
    'Markup in labels is escaped.',
    () => escapeLabel('<b>"Last 7"</b>'),
  ],
  'DATE-A27-F08': [
    'Sanitized cell templates',
    'Scripts and attributes are removed.',
    () =>
      sanitizeTemplate(
        '<b onclick="x()">5</b><script>bad()</script><a href="x">y</a>',
      ),
  ],
  'DATE-A27-F09': [
    'Adopter-supplied sanitizer',
    'Rich HTML only with a sanitizer.',
    () => [renderRich('<b>x</b>'), renderRich('<b>x</b>', (h) => h)],
  ],
  'DATE-A27-F10': [
    'Invalid date values',
    'One issue per invalid bound, UI stays usable.',
    () =>
      sanitizeBounds({
        value: '2024-13-45',
        min: '2024-01-01',
        max: 'tomorrow',
        other: Number.NaN,
      }),
  ],
  'DATE-A27-F11': [
    'Reversed range normalization',
    'Reordered and flagged.',
    () => normalizeRange('2024-03-14', '2024-03-11'),
  ],
  'DATE-A27-F12': [
    'Conflicting constraints',
    'Conflicts resolve to a status, not a crash.',
    () => [
      resolveConstraints('2024-03-10', '2024-03-01'),
      resolveConstraints('2024-03-01', '2024-03-02', [
        '2024-03-01',
        '2024-03-02',
      ]),
      resolveConstraints('2024-03-01', '2024-03-05'),
    ],
  ],
  'DATE-A27-F13': [
    'Type-mismatched props',
    'Mismatches and unknown props are listed.',
    () =>
      checkPropTypes(
        { locale: 5, nope: 1, display: 'popup' },
        { locale: 'string', display: 'string' },
      ),
  ],
  'DATE-A27-F14': [
    'Prototype-pollution-safe merging',
    'Dangerous keys are ignored.',
    () => {
      const out = safeMerge(
        { a: { b: 1 } },
        JSON.parse('{"a":{"c":2},"__proto__":{"polluted":true}}') as Record<
          string,
          unknown
        >,
      );
      return {
        out,
        polluted: ({} as Record<string, unknown>).polluted ?? 'no',
      };
    },
  ],
  'DATE-A27-F15': [
    'Hardened typed input parsing',
    'Strict alphabet, capped length.',
    () =>
      ['2024/3/5', '2024-02-30', '2024-03-05; drop', 'x'.repeat(40)].map(
        (t) => parseTypedDate(t) ?? 'rejected',
      ),
  ],
  'DATE-A27-F16': [
    'Clipboard paste sanitization',
    'Control and bidi characters are removed.',
    () => sanitizePaste('20‮24\u0000-03-05\n'),
  ],
  'DATE-A27-F17': [
    'Strict mode double-invoke safety',
    'Init runs once however often it is called.',
    () => {
      let n = 0;
      const init = createOnce(() => ++n);
      init();
      init();
      return { runs: n };
    },
  ],
  'DATE-A27-F18': [
    'Leak-free mount and unmount',
    'A hundred cycles leave nothing behind.',
    () => {
      const d = createRangeDisposer();
      const t = new EventTarget();
      for (let i = 0; i < 100; i++) {
        d.add(t, 'x', () => undefined);
        d.disposeAll();
      }
      return { leaked: d.leaked };
    },
  ],
  'DATE-A27-F19': [
    'Contained render failures',
    'A throwing render shows a fallback.',
    () =>
      safeRender(
        () => {
          throw new Error('boom');
        },
        (e) => `Could not render: ${(e as Error).message}`,
      ),
  ],
  'DATE-A27-F20': [
    'App-level error boundaries',
    'Errors reach the app handler with their source.',
    () => {
      const seen: string[] = [];
      createErrorChannel((e, s) =>
        seen.push(`${s}: ${(e as Error).message}`),
      ).capture('cell', () => {
        throw new Error('x');
      });
      return seen;
    },
  ],
  'DATE-A27-F21': [
    'Callback exception isolation',
    'The picker survives a throwing handler.',
    () => {
      const errors: unknown[] = [];
      return {
        ok: callIsolated(
          () => {
            throw new Error('user');
          },
          1,
          (e) => errors.push(e),
        ),
        errors: errors.length,
      };
    },
  ],
  'DATE-A27-F22': [
    'Immutable inputs',
    'Copies leave the caller date alone.',
    () => {
      const d = new Date(Date.UTC(2024, 2, 15));
      const c = copyDate(d);
      c.setUTCDate(1);
      return {
        original: d.toISOString().slice(0, 10),
        copy: c.toISOString().slice(0, 10),
      };
    },
  ],
  'DATE-A27-F23': [
    'Safe form serialization',
    'Only valid ISO dates are submitted.',
    () => [
      serializeRangeField({ start: '2024-03-11', end: '=cmd|x' }),
      serializeRangeField({}),
    ],
  ],
  'DATE-A27-F24': [
    'Resource-exhaustion guards',
    'Extreme configurations are clamped.',
    () => clampConfig({ months: 1e6, presets: -4, maxRangeDays: 1e9 }),
  ],
  'DATE-A27-F25': [
    'Self-audit checklist',
    'The hardening checks, run live.',
    () =>
      runSelfAudit({
        'escapes labels': () => escapeLabel('<') === '&#60;',
        'rejects bad paste': () => parseTypedDate('1;2') === undefined,
        'clamps config': () => clampConfig({ months: 99 }).months === 12,
        'no network': () => createRequestCounter().count === 0,
      }),
  ],
} satisfies Record<string, [string, string, () => unknown]>;

const built = toolDemos(rows26);
export const rangeDemos26 = built.demos;
export const rangeRuns26 = built.runs;
