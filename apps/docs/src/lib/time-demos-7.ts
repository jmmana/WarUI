import {
  registerLocaleText,
  unregisterLocaleText,
  type WarDateTimePicker,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 15, 13, 52);
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '14:30',
  inputMode: 'freeText',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail ?? null)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};
const toggle = (h: Harness, prop: string) =>
  h.button(`Toggle ${prop}`, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = !el[prop];
    h.log(`${prop} = ${String(el[prop])}`);
  });
/** Types text into the picker's field and commits it, as a reader would. */
const typed = (h: Harness, text: string) => {
  const input =
    h.el.shadowRoot?.querySelector<HTMLInputElement>('input[part=input]');
  if (!input) return;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new FocusEvent('blur'));
  h.log(`typed "${text}" -> ${String(h.el.getValue() ?? 'no value')}`);
};
const samples = (h: Harness, texts: readonly string[]) => {
  for (const text of texts) h.button(`Type "${text}"`, () => typed(h, text));
};
const h12 = { hourCycle: 'h12', format: 'hh:mm a', locale: 'en-US' };

export const timeDemos7: Record<string, Feature> = {
  'TIME-A04-F05': {
    title: 'Separator customization',
    behaviour:
      'The separator between hour and minute follows the choice; typing with any accepted separator parses to the same time.',
    props: time({
      separator: 'auto',
      locale: 'fr-CA',
      parseSeparators: ['.', ' ', 'h'],
    }),
    setup: (h) => {
      options(h, 'separator', ['auto', ':', '.', ' h ', '-']);
      options(h, 'locale', ['fr-CA', 'en-US', 'de-DE']);
      samples(h, ['09.15', '09 15', '9h15']);
      log(h, 'value-change');
    },
  },
  'TIME-A04-F08': {
    title: 'Custom AM/PM text',
    behaviour:
      'Custom labels replace the locale ones in the field and the period column. Any alias, in any case, and the first unique prefix select a period. Identical labels warn and fall back.',
    props: time({
      ...h12,
      defaultValue: '18:45',
      display: 'inline',
      meridiemLabels: { am: 'a.m.', pm: 'p.m.' },
      meridiemParseAliases: { pm: ['evening'], am: ['morning'] },
    }),
    setup: (h) => {
      samples(h, ['07:00 MORNING', '07:00 p', '07:00 Evening']);
      h.button('Format with token A', () => {
        h.el.format = 'hh:mm A';
      });
      h.button('Format with token a', () => {
        h.el.format = 'hh:mm a';
      });
      h.button('Identical labels (warns)', () => {
        h.el.meridiemLabels = { am: 'x', pm: 'x' };
      });
    },
  },
  'TIME-A04-F09': {
    title: 'Meridiem position and segment order',
    behaviour:
      'AM/PM moves before or after the time; the segments, arrow order and the column order follow.',
    props: time({
      mode: 'time',
      hourCycle: 'h12',
      locale: 'ko-KR',
      format: undefined,
      defaultValue: '18:45',
      inputMode: 'segments',
      display: 'inline',
    }),
    setup: (h) => {
      options(h, 'meridiemPosition', ['auto', 'before', 'after']);
      options(h, 'locale', ['ko-KR', 'en-US', 'ja-JP']);
    },
  },
  'TIME-A04-F11': {
    title: 'Typed input parsing with multiple formats',
    behaviour:
      'Formats are tried in order and the first match wins. Text that matches none keeps the previous value, marks the field invalid and fires invalid with the raw text and a reason.',
    props: time({
      ...h12,
      parseFormats: ['h:mma', 'h a', 'H.mm', 'Hmm'],
      defaultValue: '10:00',
    }),
    setup: (h) => {
      log(h, 'invalid', 'value-change');
      samples(h, ['9:30pm', '7 am', '18.15', '930', 'nonsense']);
      toggle(h, 'strictFormat');
    },
  },
  'TIME-A04-F12': {
    title: 'Parsing localized digits and meridiem',
    behaviour:
      'Devanagari digits parse for hi-IN. With parseAnyDigits Arabic-Indic, fullwidth and Latin digits are read too, and after commit the field shows the configured numbering system.',
    props: time({
      locale: 'hi-IN',
      numberingSystem: 'deva',
      ...{ hourCycle: 'h12', format: 'hh:mm a' },
      defaultValue: '10:00',
    }),
    setup: (h) => {
      log(h, 'invalid', 'value-change');
      samples(h, ['०९:१५ AM', '٠٩:١٥ AM', '１１:２０ AM', '09:15 pm']);
      toggle(h, 'parseAnyDigits');
    },
  },
  'TIME-A04-F13': {
    title: 'Separate display, edit and value formats',
    behaviour:
      'On focus the field switches to editFormat, on blur back to format. The value is text in valueFormat whatever the locale: ASCII, no day period words.',
    props: time({
      ...h12,
      editFormat: 'HH:mm',
      valueFormat: 'HH.mm',
      value: '18.45',
      defaultValue: undefined,
    }),
    setup: (h) => {
      log(h, 'value-change');
      h.note('Value', String(h.el.getValue()));
      h.el.addEventListener('war-value-change', () => {
        h.log(`value ${String(h.el.getValue())}`);
      });
      options(h, 'valueFormat', ['HH.mm', 'HH:mm', 'HHmm']);
      h.button('Preview edit mode', () => {
        h.el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      });
      h.button('Back to display mode', () => {
        h.el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      });
    },
  },
  'TIME-A04-F15': {
    title: 'Literal text and escaping in formats',
    behaviour:
      "Text in single quotes is literal, '' is one apostrophe, an unterminated quote is closed at the end with a warning, and segment navigation skips literals.",
    props: time({
      format: "HH'h'mm",
      defaultValue: '18:45',
      inputMode: 'segments',
    }),
    setup: (h) => {
      options(h, 'format', ["HH'h'mm", "h 'o''clock'", "HH'h", 'HH:mm']);
      h.button('hourCycle = h12', () => {
        h.el.hourCycle = 'h12';
      });
    },
  },
  'TIME-A04-F16': {
    title: 'Translatable UI strings',
    behaviour:
      'messages overrides any key, missing keys fall back to English per key, and a value may be a function of the parameters. The key list is documented by messageKeys.',
    props: time({
      display: 'popup',
      showNowButton: true,
      showClearButton: true,
      clearable: true,
      messages: { now: 'Ahora', hours: 'Horas', minutes: 'Minutos' },
    }),
    setup: (h) => {
      h.button('English defaults', () => {
        h.el.messages = undefined;
      });
      h.button('Sample Spanish (authored here)', () => {
        h.el.messages = {
          now: 'Ahora',
          clear: 'Borrar',
          hours: 'Horas',
          minutes: 'Minutos',
          time: 'Hora',
        };
      });
      h.button('Function message', () => {
        h.el.messages = { now: (v) => `Now (${String(v['unit'] ?? 'local')})` };
      });
      h.button('Open panel', () => {
        h.el.show();
      });
    },
  },
  'TIME-A04-F17': {
    title: 'Translatable ARIA labels and announcements',
    behaviour:
      'Commit announcements use {time}, {hour}, {minute} and {meridiem}; cancelling the announce event keeps a message out of the live region. An external aria-labelledby names the field.',
    props: time({
      ...h12,
      defaultValue: '18:45',
      announce: true,
      commitTriggers: ['enter'],
      announcementMessages: {
        commit: 'Hora fijada: {hour}:{minute} {meridiem}',
      },
    }),
    setup: (h) => {
      log(h, 'announce');
      let mute = false;
      h.el.addEventListener('war-announce', (e) => {
        if (mute) e.preventDefault();
      });
      h.button('Toggle mute (onAnnounce suppresses)', () => {
        mute = !mute;
        h.log(`mute = ${String(mute)}`);
      });
      h.button('Commit 07:15 AM', () => {
        const input =
          h.el.shadowRoot?.querySelector<HTMLInputElement>('input[part=input]');
        if (!input) return;
        input.value = '07:15 AM';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
        );
      });
      h.button('Use aria-labelledby', () => {
        const id = 'time-demo-label';
        let label = h.doc.getElementById(id);
        if (!label) {
          label = h.doc.createElement('span');
          label.id = id;
          label.textContent = 'Pickup time';
          h.toolbar.append(label);
        }
        h.el.setAttribute('aria-labelledby', id);
        h.el.requestUpdate();
      });
    },
  },
  'TIME-A04-F18': {
    title: 'Localized validation messages',
    behaviour:
      'Type 6:30 PM or 8:00 AM: the message is a template whose {min}, {max} and {time} use the display format and digits.',
    props: time({
      ...h12,
      minTime: '09:00',
      maxTime: '17:00',
      defaultValue: '10:00',
      errorMessages: {
        'min-time': 'Opens at {min}; {time} is too early.',
        'max-time': 'Closes at {max}; {time} is too late.',
      },
    }),
    setup: (h) => {
      samples(h, ['6:30 PM', '8:00 AM', '12:00 PM']);
      h.button('Spanish template', () => {
        h.el.errorMessages = {
          'min-time': 'Abre a las {min}.',
          'max-time': 'Cierra a las {max}.',
        };
      });
      options(h, 'locale', ['en-US', 'de-DE']);
    },
  },
  'TIME-A04-F21': {
    title: 'Custom formatter and parser hooks',
    behaviour:
      'The formatter shows Noon and Midnight and defers otherwise; the parser reads those words and rejects "bad". Returning undefined falls back to the built-in behavior; column labels may use it too.',
    props: time({
      defaultValue: '12:00',
      display: 'inline',
      formatter: (value: Date, context: { target: string }) => {
        if (context.target === 'column' && value.getUTCHours() !== 12)
          return undefined;
        if (value.getUTCHours() === 12 && value.getUTCMinutes() === 0)
          return 'Noon';
        if (value.getUTCHours() === 0 && value.getUTCMinutes() === 0)
          return context.target === 'input' ? 'Midnight' : undefined;
        return undefined;
      },
      parser: (
        text: string,
        context: { defaultParse: (value: string) => Date | null },
      ) => {
        const word = text.trim().toLowerCase();
        if (word === 'noon') return new Date(Date.UTC(1970, 0, 1, 12));
        if (word === 'midnight') return new Date(Date.UTC(1970, 0, 1, 0));
        if (word === 'bad') return null;
        return context.defaultParse(text);
      },
    }),
    setup: (h) => {
      log(h, 'invalid', 'value-change');
      samples(h, ['midnight', 'noon', '08:30', 'bad']);
      h.button('Remove hooks', () => {
        h.el.formatter = undefined;
        h.el.parser = undefined;
      });
    },
  },
  'TIME-A04-F22': {
    title: 'User-supplied locale text registration and fallback chain',
    behaviour:
      'Register a docs-authored pack for xx-demo with registerLocaleText; strings resolve instance messages, then the exact tag, then the language, then English. Missing keys fire missing-translation once per key and locale.',
    props: time({
      display: 'popup',
      showNowButton: true,
      uiLocale: 'xx-demo',
      messages: undefined,
    }),
    setup: (h) => {
      log(h, 'missing-translation');
      const pack = { now: 'Nöw~~', hours: 'Höürs~~', time: 'Tïmé~~' };
      h.button('Register xx-demo pack', () => {
        registerLocaleText('xx-demo', pack);
        h.el.requestUpdate();
        h.log('registered xx-demo');
      });
      h.button('Unregister pack', () => {
        unregisterLocaleText('xx-demo');
        h.el.requestUpdate();
        h.log('unregistered xx-demo');
      });
      h.button('Pseudo-localize all strings', () => {
        h.el.messages = Object.fromEntries(
          ['now', 'hours', 'minutes', 'seconds', 'time', 'clear'].map((k) => [
            k,
            `[${k.toUpperCase()}~~~]`,
          ]),
        );
      });
      options(h, 'uiLocale', ['xx-demo', 'xx', 'fr-CA', 'en']);
      h.button('Open panel', () => {
        (h.el as WarDateTimePicker).show();
      });
    },
  },
};
