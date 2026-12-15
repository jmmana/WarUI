import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const typed = (extra: Record<string, unknown> = {}) => ({
  display: 'popup',
  viewDate: 1710460800000,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail ?? {})}`);
    });
};
const segments = (extra: Record<string, unknown> = {}) =>
  typed({ inputMode: 'segments', ...extra });

export const entryDemos: Record<string, Feature> = {
  'DATE-A02-F01': {
    title: 'Typed date entry with a display format',
    behaviour:
      'Type 03/20/2024 and press Tab: the value is 2024-03-20 and the field keeps the format.',
    props: typed({ format: 'MM/dd/yyyy' }),
  },
  'DATE-A02-F02': {
    title: 'Placeholder from the locale',
    behaviour:
      'The empty field shows the date pattern of its locale; switch between en-US and de-DE.',
    props: typed({
      placeholder: 'auto',
      format: undefined,
      defaultValue: null,
    }),
    setup: (h) => {
      for (const locale of ['en-US', 'de-DE'])
        h.button(locale, () => {
          h.el.locale = locale;
        });
    },
  },
  'DATE-A02-F03': {
    title: 'Commit on Enter and blur',
    behaviour:
      'Type a date: nothing is committed until you press Enter or leave the field.',
    props: typed({ commitTriggers: ['blur', 'enter'] }),
  },
  'DATE-A02-F04': {
    title: 'Clear button',
    behaviour:
      'The × empties the field in one step and shows only when there is something to clear.',
    props: typed({ clearable: true, clearButtonLabel: 'Clear date' }),
    setup: (h) => log(h, 'cleared'),
  },
  'DATE-A02-F05': {
    title: 'Calendar trigger and opening on focus',
    behaviour:
      'The ▾ button opens the calendar; focusing the field opens it too.',
    props: typed({ openOnFocus: true, openOnInputClick: true }),
    setup: (h) => log(h, 'open', 'close'),
  },
  'DATE-A02-F06': {
    title: 'Format-aware input mask',
    behaviour:
      'Type 03202024: separators appear by themselves and letters are ignored.',
    props: typed({ mask: true, format: 'MM/dd/yyyy', defaultValue: null }),
  },
  'DATE-A02-F07': {
    title: 'Segmented date fields',
    behaviour:
      'Month, day and year are separate spin buttons; type or use the arrows.',
    props: segments({ format: 'MM/dd/yyyy' }),
  },
  'DATE-A02-F08': {
    title: 'Stepping segments with the keyboard',
    behaviour:
      'Up and Down step one, PageUp and PageDown step more, and values wrap at the ends.',
    props: segments({ segmentWrap: 'wrap', pageStep: { day: 7, month: 3 } }),
  },
  'DATE-A02-F09': {
    title: 'Strict parsing',
    behaviour:
      'Only the exact format is accepted: 2024/3/5 is rejected, 2024-03-05 is accepted.',
    props: typed({ strictFormat: true }),
    setup: (h) => log(h, 'parse-error'),
  },
  'DATE-A02-F10': {
    title: 'Lenient parsing',
    behaviour:
      'Type 3.20.2024, "March 20, 2024" or "Wed 20 mar 2024": all mean the same day.',
    props: typed({ lenient: true, format: 'MM/dd/yyyy' }),
    setup: (h) => log(h, 'parsed', 'parse-error'),
  },
  'DATE-A02-F11': {
    title: 'Several accepted formats',
    behaviour:
      'Type 20.03.2024 or 20240320: the log names the format that matched.',
    props: typed({ parseFormats: ['dd.MM.yyyy', 'yyyyMMdd'] }),
    setup: (h) => log(h, 'parsed', 'parse-error'),
  },
  'DATE-A02-F12': {
    title: 'Two-digit years',
    behaviour: 'With pivot 50, 03/05/24 is 2024 and 03/05/75 is 1975.',
    props: typed({
      format: 'MM/dd/yy',
      twoDigitYear: 'pivot',
      twoDigitYearPivot: 50,
    }),
  },
  'DATE-A02-F13': {
    title: 'Completing partial dates',
    behaviour:
      'Type 20 for the 20th of this month, or 4/2 for 2 April, then press Tab.',
    props: typed({
      format: 'MM/dd/yyyy',
      partialDateCompletion: true,
      referenceDate: 1710460800000,
    }),
    setup: (h) => log(h, 'parsed'),
  },
  'DATE-A02-F14': {
    title: 'Paste handling',
    behaviour:
      'Paste a whole date, even with spaces around it; unusable text is rejected and logged.',
    props: segments({ parseFormats: ['dd.MM.yyyy'] }),
    setup: (h) => {
      log(h, 'paste', 'paste-rejected');
      h.button('Paste " 20.03.2024 "', () => {
        h.el.pasteText(' 20.03.2024 ');
      });
      h.button('Paste "soon"', () => {
        h.el.pasteText('soon');
      });
    },
  },
  'DATE-A02-F15': {
    title: 'Invalid input feedback',
    behaviour:
      'Type 31/31 and press Tab: the field turns invalid with a message read by screen readers.',
    props: typed({
      errorMessage: 'Enter a date as yyyy-MM-dd',
      invalidOnBlur: 'keep',
    }),
    setup: (h) => log(h, 'parse-error'),
  },
  'DATE-A02-F16': {
    title: 'Limits on typed dates',
    behaviour:
      'Allowed: 11–29 March, except the 20th. Other typed dates are rejected with a reason.',
    props: typed({
      min: '2024-03-11',
      max: '2024-03-29',
      outOfRange: 'reject',
      disabledDates: ['2024-03-20'],
    }),
    setup: (h) => log(h, 'validation', 'range-violation'),
  },
  'DATE-A02-F17': {
    title: 'Escape reverts pending edits',
    behaviour: 'Edit the text and press Escape: the committed date comes back.',
    props: typed({ escapeReverts: true, commitTriggers: ['enter', 'blur'] }),
    setup: (h) => log(h, 'reverted'),
  },
  'DATE-A02-F18': {
    title: 'Read-only and disabled',
    behaviour:
      'Read-only text can be focused and copied; disabled takes no focus at all.',
    props: typed({ readonly: true, clearable: true }),
    setup: (h) => {
      h.button('Toggle read-only', () => {
        h.el.readonly = !h.el.readonly;
      });
      h.button('Toggle disabled', () => {
        h.el.disabled = !h.el.disabled;
      });
    },
  },
  'DATE-A02-F19': {
    title: 'Words and shortcuts',
    behaviour: 'Type today, tomorrow, +3d or next monday and press Tab.',
    props: typed({ shorthand: true, now: () => 1710460800000 }),
    setup: (h) => log(h, 'parsed'),
  },
  'DATE-A02-F20': {
    title: 'Custom parser',
    behaviour:
      'The parse hook reads "d79" as day 79 of 2024; other text uses the built-in parser.',
    props: typed({
      parse: (text: string) => {
        const match = /^d(\d{1,3})$/.exec(text);
        return match ? Date.UTC(2024, 0, Number(match[1])) : undefined;
      },
    }),
    setup: (h) => log(h, 'parsed'),
  },
  'DATE-A02-F21': {
    title: 'Native digits',
    behaviour:
      'Arabic-Indic digits are shown, and both those and Latin digits can be typed.',
    props: typed({ locale: 'ar-EG', numberingSystem: 'arab' }),
  },
  'DATE-A02-F22': {
    title: 'Right-to-left field',
    behaviour: 'In RTL the field, × and ▾ mirror; segments keep their order.',
    props: segments({ locale: 'he-IL', clearable: true, format: 'dd/MM/yyyy' }),
    setup: (h) => {
      h.el.dir = 'rtl';
    },
  },
  'DATE-A02-F23': {
    title: 'IME composition and mobile keyboard',
    behaviour:
      'The field asks for a numeric keyboard with a "done" key and never parses half-composed text.',
    props: typed({ inputModeHint: 'numeric' }),
    setup: (h) => {
      h.el.enterKeyHint = 'done';
      h.el.requestUpdate();
      log(h, 'input-change');
    },
  },
  'DATE-A02-F24': {
    title: 'Forms: submit, reset and required',
    behaviour:
      'Submit sends date=…; clear the field and the required form refuses to send.',
    props: typed({ required: true, clearable: true, submitFormat: 'date' }),
    setup: (h) => void inForm(h),
  },
  'DATE-A02-F25': {
    title: 'Input API: methods and events',
    behaviour:
      'Read the raw text, parse without committing, commit, clear and focus from script.',
    props: typed({ commitTriggers: ['enter'] }),
    setup: (h) => {
      log(h, 'input-change', 'parse-error');
      h.button('getInputText', () => h.log(`text ${h.el.getInputText()}`));
      h.button('parseDate("2024-03-25")', () => {
        h.log(`parsed ${h.el.parseDate('2024-03-25')?.toISOString()}`);
      });
      h.button('commit', () => void h.el.commit());
      h.button('clear', () => void h.el.clear());
      h.button('focus', () => h.el.focus());
    },
  },
  'DATE-A02-F26': {
    title: 'Announcing how text is understood',
    behaviour:
      'While you type, a status line says which date the text means, or that it is not one yet.',
    props: typed({ parsePreview: true }),
  },
};
