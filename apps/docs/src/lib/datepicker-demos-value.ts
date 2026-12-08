import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const value = { defaultValue: undefined, value: '2024-03-15' };
const log = (h: Harness, name: string, pick: (d: never) => unknown) => {
  h.el.addEventListener(`war-${name}`, (e) => {
    h.log(
      `${name} ${JSON.stringify(pick((e as CustomEvent).detail as never))}`,
    );
  });
};
type Change = {
  source: string;
  previousValue: unknown;
  formatted: string;
  validity: { valid: boolean };
};

export const valueDemos: Record<string, Feature> = {
  'DATE-A01-F01': {
    title: 'Uncontrolled mode with defaultValue',
    behaviour:
      'The picker owns its value. Pick a day, then change defaultValue: the selection stays.',
    setup: (h) => {
      h.button('Change defaultValue', () => {
        h.el.defaultValue = '2000-01-01';
      });
    },
  },
  'DATE-A01-F02': {
    title: 'Controlled mode with value',
    behaviour:
      'The host owns the value: it writes back what war-value-change reports, and "Set from host" replaces it.',
    props: value,
    setup: (h) => {
      h.el.addEventListener('war-value-change', (e) => {
        h.el.value = (e as CustomEvent<{ value: string }>).detail.value;
      });
      h.button('Set from host', () => {
        h.el.value = '2024-03-01';
      });
    },
  },
  'DATE-A01-F03': {
    title: 'Empty state and clearing',
    behaviour:
      'Press the × button or "Clear": the value becomes null and the × disappears.',
    props: { clearable: true },
    setup: (h) => {
      h.button('Clear', () => void h.el.clear());
    },
  },
  'DATE-A01-F04': {
    title: 'Native Date object input',
    behaviour:
      'A Date goes in and a Date comes out. An Invalid Date is reported as invalid, not as a day.',
    props: {
      valueType: 'date',
      defaultValue: new Date(Date.UTC(2024, 2, 15)),
    },
    setup: (h) => {
      h.button('Set an Invalid Date', () => {
        h.el.setValue(new Date('nope'));
      });
    },
  },
  'DATE-A01-F05': {
    title: 'ISO 8601 string input',
    behaviour:
      'Date-only strings are calendar days with no time-zone shift. Strings with an offset are accepted too.',
    setup: (h) => {
      h.button('Set 2024-03-20', () => void h.el.setValue('2024-03-20'));
      h.button(
        'Set with offset',
        () => void h.el.setValue('2024-03-21T10:00:00+02:00'),
      );
    },
  },
  'DATE-A01-F06': {
    title: 'Epoch number input',
    behaviour:
      'With epochUnit "s" the number 1710460800 is 2024-03-15; picks are emitted in seconds.',
    props: { valueType: 'epoch', epochUnit: 's', defaultValue: 1710460800 },
  },
  'DATE-A01-F07': {
    title: 'Change details: previous value, source, text, validity',
    behaviour:
      'Pick a day or type one: the log shows the previous value, the source, the formatted text and validity.',
    setup: (h) => {
      log(h, 'value-change', (d: Change) => ({
        source: d.source,
        previousValue: d.previousValue,
        formatted: d.formatted,
        valid: d.validity.valid,
      }));
    },
  },
  'DATE-A01-F08': {
    title: 'Imperative value API',
    behaviour:
      'getValue, setValue, clear and validity work from script; a silent setValue emits nothing.',
    setup: (h) => {
      h.button('setValue', () => void h.el.setValue('2024-03-22'));
      h.button(
        'setValue silent',
        () => void h.el.setValue('2024-03-23', { silent: true }),
      );
      h.button('clear', () => void h.el.clear());
      h.button('getValidity', () => {
        h.log(`valid ${String(h.el.validity?.valid !== false)}`);
      });
    },
  },
  'DATE-A01-F09': {
    title: 'Output value type',
    behaviour:
      'The same pick is emitted as an ISO string, a Date or epoch milliseconds.',
    setup: (h) => {
      for (const type of ['iso', 'date', 'epoch'] as const)
        h.button(`Emit ${type}`, () => {
          h.el.emitAs = type;
        });
    },
  },
  'DATE-A01-F10': {
    title: 'String output format',
    behaviour:
      'valueFormat "dd.MM.yyyy" shapes the value; the field keeps its own display format.',
    props: { valueFormat: 'dd.MM.yyyy', defaultValue: '15.03.2024' },
  },
  'DATE-A01-F11': {
    title: 'Calendar dates without time-zone drift',
    behaviour:
      'The day stays 15 March in every zone, even far from UTC, because no instant is involved.',
    props: { plainValues: true },
    setup: (h) => {
      for (const zone of ['Pacific/Kiritimati', 'Pacific/Pago_Pago'])
        h.button(zone, () => {
          h.el.timeZone = zone;
        });
    },
  },
  'DATE-A01-F13': {
    title: 'Time zone for instant values',
    behaviour:
      'The same instant (2024-03-15T23:00Z) is 15 March in UTC and 16 March in Tokyo.',
    props: { valueType: 'epoch', defaultValue: 1710543600000 },
    setup: (h) => {
      for (const zone of ['UTC', 'Asia/Tokyo'])
        h.button(zone, () => {
          h.el.timeZone = zone;
          void h.el.updateComplete.then(() => {
            h.el.setValue(1710543600000);
          });
        });
    },
  },
  'DATE-A01-F14': {
    title: 'Immutable value updates',
    behaviour:
      'Every read is a new Date: changing it, or the one you passed in, does not move the picker.',
    props: {
      valueType: 'date',
      defaultValue: new Date(Date.UTC(2024, 2, 15)),
    },
    setup: (h) => {
      h.button('Mutate the Date I read', () => {
        (h.el.getValue() as Date).setUTCFullYear(1999);
      });
    },
  },
  'DATE-A01-F15': {
    title: 'Equality by calendar day',
    behaviour:
      'Setting the same day in another shape (Date or a time on that day) emits no change.',
    props: { equalityGranularity: 'day' },
    setup: (h) => {
      h.button(
        'Same day, other shape',
        () => void h.el.setValue('2024-03-15T18:00:00Z'),
      );
      h.button('Next day', () => void h.el.setValue('2024-03-16'));
    },
  },
  'DATE-A01-F16': {
    title: 'Custom equality',
    behaviour:
      'isEqual treats days of the same month as equal, so only a new month emits a change.',
    props: {
      isEqual: (a: unknown, b: unknown) =>
        String(a).slice(0, 7) === String(b).slice(0, 7),
    },
    setup: (h) => {
      h.button('Same month', () => void h.el.setValue('2024-03-28'));
      h.button('Next month', () => void h.el.setValue('2024-04-02'));
    },
  },
  'DATE-A01-F17': {
    title: 'Invalid value representation',
    behaviour:
      'Type 2024-02-30 and press Tab: the text is kept, the field is invalid and the reason is logged.',
    setup: (h) => {
      h.button('Report validity', () => {
        h.log(`badInput ${String(h.el.validity?.badInput === true)}`);
      });
    },
  },
  'DATE-A01-F18': {
    title: 'Partial input state',
    behaviour:
      'With segments, partialState lists what is filled and the value waits until the date is complete.',
    props: { inputMode: 'segments', defaultValue: null },
    setup: (h) => {
      h.button('Report segments', () => {
        h.log(
          `${JSON.stringify(h.el.partialState)} complete=${String(h.el.isComplete)}`,
        );
      });
    },
  },
  'DATE-A01-F19': {
    title: 'Commit timing',
    behaviour:
      'Choose when typed text becomes the value: when complete, on Enter or on blur.',
    props: { commitTriggers: ['enter'] },
    setup: (h) => {
      for (const trigger of ['complete', 'enter', 'blur'] as const)
        h.button(`Commit on ${trigger}`, () => {
          h.el.commitTriggers = [trigger];
        });
    },
  },
  'DATE-A01-F20': {
    title: 'Native form submission',
    behaviour: 'Press Submit: the form sends date=2024-03-15.',
    props: { submitFormat: 'date' },
    setup: (h) => void inForm(h),
  },
  'DATE-A01-F21': {
    title: 'Form reset restores the default',
    behaviour: 'Pick another day and press Reset: 15 March comes back.',
    setup: (h) => void inForm(h),
  },
  'DATE-A01-F25': {
    title: 'Web Component binding',
    behaviour:
      'The value property and the default-value attribute work without any framework; events bubble as war-value-change.',
    props: { name: 'date' },
    setup: (h) => {
      h.button('Set value property', () => {
        h.el.value = '2024-03-29';
      });
    },
  },
  'DATE-A01-F26': {
    title: 'Controlled and uncontrolled diagnostics',
    behaviour:
      'Switching a picker with defaultValue to a controlled value warns once in the console.',
    props: { devWarnings: true },
    setup: (h) => {
      const warn = console.warn;
      h.button('Switch to controlled', () => {
        console.warn = (message: string) => {
          h.log(`warning: ${message}`);
        };
        h.el.value = '2024-03-18';
        void h.el.updateComplete.then(() => {
          console.warn = warn;
        });
      });
    },
  },
  'DATE-A01-F27': {
    title: 'Pluggable date adapter',
    behaviour:
      'An adapter converts your own date objects; here a { y, m, d } record goes in and comes out.',
    props: {
      valueType: 'adapter',
      adapter: {
        name: 'ymd',
        isValid: (v: { y?: number }) => typeof v?.y === 'number',
        toInstant: (v: { y: number; m: number; d: number }) =>
          Date.UTC(v.y, v.m - 1, v.d),
        fromInstant: (ms: number) => {
          const date = new Date(ms);
          return {
            y: date.getUTCFullYear(),
            m: date.getUTCMonth() + 1,
            d: date.getUTCDate(),
          };
        },
      },
      defaultValue: { y: 2024, m: 3, d: 15 },
    },
  },
};
