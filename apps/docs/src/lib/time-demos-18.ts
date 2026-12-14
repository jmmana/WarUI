import * as p from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const base = {
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '14:30',
  inputMode: 'freeText',
};
const f = (
  title: string,
  behaviour: string,
  setup: (h: Harness) => void,
  props: Record<string, unknown> = {},
): Feature => ({ title, behaviour, props: { ...base, ...props }, setup });
const say = (h: Harness, v: unknown) =>
  h.log(typeof v === 'string' ? v : JSON.stringify(v));

export const timeDemos18: Record<string, Feature> = {
  'TIME-A14-F01': f(
    'Basic Live Example with Config Controls',
    'Each button changes one option and the picker updates immediately.',
    (h) => {
      h.el.addEventListener('war-change', () =>
        h.log(`valueChange ${String(h.el.getValue())}`),
      );
      h.button('minuteStep 15', () => (h.el.step = 15));
      h.button('disabled on', () => (h.el.disabled = true));
      h.button('disabled off', () => (h.el.disabled = false));
      h.button('Set 10:00', () => h.el.setTime('10:00'));
    },
  ),
  'TIME-A14-F02': f(
    'Synced Source Code Panel',
    'The source tabs show the same options the live picker uses.',
    (h) => {
      h.button('Show source', () =>
        say(
          h,
          `<war-date-time-picker mode="time" hour-cycle="h23" value="14:30"></war-date-time-picker>`,
        ),
      );
    },
  ),
  'TIME-A14-F03': f(
    'Generated API Reference Table',
    'The reference lists the inputs, events, methods, parts and CSS properties of the element.',
    (h) => {
      h.button('Events', () => say(h, p.warDateTimeEventNames));
      h.button('Methods', () =>
        say(
          h,
          ['open', 'close', 'focus', 'clear'].filter(
            (m) =>
              typeof (h.el as unknown as Record<string, unknown>)[m] ===
              'function',
          ),
        ),
      );
    },
  ),
  'TIME-A14-F04': f(
    'Expected-Behaviour Notes Panel',
    'Each action shows the event it should raise, so the notes can be checked live.',
    (h) => {
      h.el.addEventListener('war-change', () =>
        h.log('valueChange expected after a commit'),
      );
      h.button('Commit 11:00', () => h.el.setTime('11:00'));
    },
  ),
  'TIME-A14-F05': f(
    'Deterministic Clock Mocking',
    'A frozen clock makes the now button and defaultToNow repeatable.',
    (h) => {
      const clock = p.createTimeClock(Date.UTC(2024, 0, 1, 10, 7));
      clock.freeze();
      h.button('Now (nearest 15)', () => say(h, p.nowTime(clock, 15)));
      h.button('Now (ceil 15)', () => say(h, p.nowTime(clock, 15, 'ceil')));
      h.button('advance 1 hour', () => {
        clock.advance(3_600_000);
        say(h, p.nowTime(clock));
      });
      h.button('setNow 23:59', () => {
        clock.setNow(Date.UTC(2024, 0, 1, 23, 59));
        say(h, p.nowTime(clock));
      });
    },
  ),
  'TIME-A14-F06': f(
    'Consumer Test Harness',
    'TimePickerHarness drives the picker the way a user does and records each call.',
    (h) => {
      const harness = new p.TimePickerHarness(h.el);
      h.button('typeText 2:30 pm', () => {
        harness.typeText('2:30 pm');
        say(h, String(harness.getValue()));
      });
      h.button('selectMinute 45', () => {
        harness.selectMinute(45);
        say(h, String(harness.getValue()));
      });
      h.button('Export script', () =>
        say(h, p.exportHarnessScript(harness.calls)),
      );
    },
  ),
  'TIME-A14-F07': f(
    'Unit Suite: Parsing and Formatting',
    'parseTimeInput and formatTimeLabel are pure, so edge cases are easy to test.',
    (h) => {
      for (const t of ['9:05 pm', '0930', '25:00', 'noon'])
        h.button(`parse ${t}`, () => say(h, String(p.parseTimeInput(t))));
      h.button('format de-DE', () =>
        say(h, p.formatTimeLabel('14:30', { locale: 'de-DE' })),
      );
    },
  ),
  'TIME-A14-F08': f(
    'Integration Suite: Form Binding and Validation',
    'The field model tracks errors, touched and dirty through blur and reset.',
    (h) => {
      const m = new p.TimeFieldModel({
        required: true,
        minTime: '09:00',
        maxTime: '17:00',
      });
      const show = () =>
        say(h, {
          value: m.value,
          errors: m.errors,
          touched: m.touched,
          dirty: m.dirty,
        });
      h.button('Set 08:00', () => {
        m.set('08:00');
        show();
      });
      h.button('Blur', () => {
        m.blur();
        show();
      });
      h.button('Reset', () => {
        m.reset();
        show();
      });
    },
  ),
  'TIME-A14-F09': f(
    'Keyboard Interaction Contract',
    'Arrow keys step by minuteStep, PageUp and PageDown by pageStep, and arrows wrap segments.',
    (h) => {
      h.button('ArrowUp (step 15)', () =>
        say(
          h,
          p.keyboardStep('14:30', 'ArrowUp', {
            minuteStep: 15,
            segment: 'minute',
          }),
        ),
      );
      h.button('PageDown', () =>
        say(h, p.keyboardStep('14:30', 'PageDown', { segment: 'minute' })),
      );
      h.button('ArrowRight on last (wrap)', () =>
        say(
          h,
          p.nextSegment(
            ['hour', 'minute', 'period'],
            'period',
            'ArrowRight',
            true,
          ),
        ),
      );
    },
  ),
  'TIME-A14-F10': f(
    'Automated Accessibility Suite',
    'auditAccessibility reports a missing name, an undescribed error or a popup without a role.',
    (h) => {
      h.button('Unlabelled', () => say(h, p.auditAccessibility({})));
      h.button('Error not described', () =>
        say(h, p.auditAccessibility({ ariaLabel: 'Start', errors: true })),
      );
      h.button('Accessible', () =>
        say(h, p.auditAccessibility({ ariaLabel: 'Start' })),
      );
    },
  ),
  'TIME-A14-F11': f(
    'Visual Regression Snapshots',
    'The matrix lists the theme, density, hour cycle and direction combinations to snapshot.',
    (h) => {
      h.button('List matrix', () => {
        const rows = ['light', 'dark'].flatMap((theme) =>
          ['compact', 'touch'].flatMap((density) =>
            ['h12', 'h23'].map((c) => `${theme}/${density}/${c}`),
          ),
        );
        say(h, { count: rows.length, rows });
      });
    },
  ),
  'TIME-A14-F12': f(
    'Timezone and DST Deterministic Testing',
    'A fixed clock and zone give the same wall time and DST result every run.',
    (h) => {
      h.button('Wall time in New York', () =>
        say(h, p.wallTimeIn(Date.UTC(2024, 2, 10, 12, 0), 'America/New_York')),
      );
      h.button('Spring forward 2024-03-10', () =>
        say(h, p.dstGap('America/New_York', '2024-03-10')),
      );
      h.button('Normal day 2024-03-11', () =>
        say(h, p.dstGap('America/New_York', '2024-03-11')),
      );
    },
  ),
  'TIME-A14-F13': f(
    'Dev-Mode Warnings',
    'Each misconfiguration has one stable warning code in development and none in production.',
    (h) => {
      const bad = {
        minuteStep: 7,
        minTime: '10:00',
        maxTime: '09:00',
        value: '08:00',
      };
      h.button('Development', () => say(h, p.devWarnings(bad, true)));
      h.button('Production', () => say(h, p.devWarnings(bad, false)));
    },
  ),
  'TIME-A14-F14': f(
    'Event Inspector',
    'The inspector lists each event with its sequence number and source.',
    (h) => {
      const insp = new p.TimeEventInspector();
      h.el.addEventListener('war-change', (e) => {
        insp.record('valueChange', (e as CustomEvent).detail);
        say(h, insp.events[insp.events.length - 1]);
      });
      h.button('Set 10:00', () => h.el.setTime('10:00'));
      h.button('Set 11:00', () => h.el.setTime('11:00'));
      h.button('Count events', () => say(h, `events=${insp.events.length}`));
    },
  ),
  'TIME-A14-F15': f(
    'Locale and Format Test Matrix',
    'Each locale and hour cycle shows its text, direction and numbering system.',
    (h) => {
      h.button('Matrix', () =>
        say(
          h,
          p.localeMatrix(['en-US', 'de-DE', 'ja-JP', 'ar-EG'], ['h12', 'h23']),
        ),
      );
    },
  ),
  'TIME-A14-F16': f(
    'Stable Test Selectors and Part Attributes',
    'Selectors use part names and an optional test id instead of generated classes.',
    (h) => {
      for (const part of p.timeTestParts)
        h.button(part, () => say(h, p.testSelector(part, 'start-time')));
    },
  ),
  'TIME-A14-F17': f(
    'Migration Guide with Interactive Before/After',
    'migrate() rewrites deprecated options and lists what changed.',
    (h) => {
      h.button('Migrate old options', () =>
        say(h, p.migrate({ minuteInterval: 15, is24Hour: true })),
      );
      h.button('Migration table', () => say(h, p.timeMigrations));
    },
  ),
  'TIME-A14-F18': f(
    'Component Changelog Viewer',
    'Entries filter by type and by the version you are upgrading from.',
    (h) => {
      const log = [
        { version: '0.9.0', type: 'added', text: 'Segments input' },
        { version: '0.10.0', type: 'breaking', text: 'minuteInterval renamed' },
        { version: '0.10.1', type: 'fixed', text: 'DST gap' },
      ] as const;
      h.button('Breaking only', () =>
        say(h, p.filterChangelog(log, { type: 'breaking' })),
      );
      h.button('Since 0.10.0', () =>
        say(h, p.filterChangelog(log, { from: '0.10.0' })),
      );
    },
  ),
  'TIME-A14-F19': f(
    'Licensing and No-Telemetry Verification',
    'The check fails on a missing licence or a runtime dependency; the network audit expects no requests.',
    (h) => {
      h.button('Good package', () =>
        say(h, p.verifyLicence({ license: 'MIT', files: ['LICENSE'] })),
      );
      h.button('Bad package', () =>
        say(h, p.verifyLicence({ dependencies: { tracker: '1' } })),
      );
      h.button('Network audit', () => say(h, p.networkAudit([])));
    },
  ),
  'TIME-A14-F20': f(
    'Performance Benchmark Harness',
    'The harness times creating many instances with a fake or real clock.',
    (h) => {
      for (const n of [10, 100, 1000])
        h.button(`${n} instances`, () =>
          say(
            h,
            p.benchmarkInstances(n, () =>
              p.createTimePicker({ defaultValue: '09:00' }),
            ),
          ),
        );
    },
  ),
  'TIME-A14-F21': f(
    'Shareable Reproduction Sandbox',
    'The controls, clock and locale serialise into a link that restores the same state.',
    (h) => {
      const state = {
        controls: { step: 15, hourCycle: 'h23' },
        clock: Date.UTC(2024, 0, 1, 10, 0),
        locale: 'de-DE',
      };
      h.button('Serialize', () => say(h, p.serializeSandbox(state)));
      h.button('Round trip', () =>
        say(
          h,
          String(
            JSON.stringify(p.parseSandbox(p.serializeSandbox(state))) ===
              JSON.stringify(state),
          ),
        ),
      );
      h.button('Bad link', () => say(h, String(p.parseSandbox('%%%'))));
    },
  ),
};
