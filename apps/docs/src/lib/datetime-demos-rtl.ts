/** The right-to-left examples of the date and time picker (DATE-A15). */
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';
import type { Control } from './examples.js';
import { batch3Demos } from './datepicker-demos-batch3.js';
import { directionDemos } from './datepicker-demos-direction.js';
import { directionLayoutDemos } from './datepicker-demos-direction-layout.js';
import { rtlGalleryDemo } from './datetime-demos-rtl-gallery.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);

const select = (name: string, label: string, values: readonly string[]): Control => ({
  name,
  label,
  type: 'select',
  default: values[0]!,
  options: values.map((value) => ({ value, label: value })),
});

const assign = (h: Harness, values: Record<string, unknown>): void => {
  Object.assign(h.el, values);
};

/** Buttons that set one property to each of the values. */
const offer = (h: Harness, prop: string, values: readonly unknown[]): void => {
  for (const value of values) h.button(`${prop} = ${JSON.stringify(value) ?? 'unset'}`, () => assign(h, { [prop]: value }));
};

const watch = (h: Harness, names: readonly string[]): void => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`));
};

/** The same demo with a time next to the date. */
const withTime = (demo: Feature, extra: Record<string, unknown> = {}): Feature => ({
  ...demo,
  props: { ...demo.props, mode: 'datetime', ...extra },
});

/** A demo of the right-to-left picker with `dir` as its first control. */
const rtl = (title: string, behaviour: string, props: Record<string, unknown>, setup?: (h: Harness) => void, controls: Control[] = []): Feature => ({
  title,
  behaviour,
  props: { mode: 'datetime', now, ...props },
  controls: [select('dir', 'dir', ['rtl', 'ltr']), ...controls],
  ...(setup ? { setup } : {}),
});

export const rtlDemos: Record<string, Feature> = {
  'DATE-A15-F01': withTime(directionDemos['DATE-A14-F02']!),
  'DATE-A15-F02': withTime(directionDemos['DATE-A14-F03']!),
  'DATE-A15-F03': withTime(directionLayoutDemos['DATE-A14-F14']!),
  'DATE-A15-F04': withTime(directionLayoutDemos['DATE-A14-F07']!),
  'DATE-A15-F05': rtl(
    'Direction and language on the popup',
    'With observeDirection the field and the popup carry the resolved dir and lang, also while open. The popup stays in the picker’s own tree (top layer), so the direction of the body never reaches it.',
    { display: 'popup', observeDirection: true, locale: 'he-IL' },
    (h) => {
      h.button('Toggle body dir', () => (h.doc.body.dir = h.doc.body.dir === 'rtl' ? '' : 'rtl'));
      watch(h, ['direction-change']);
    },
  ),
  'DATE-A15-F06': withTime(directionLayoutDemos['DATE-A14-F04']!),
  'DATE-A15-F07': withTime(batch3Demos['DATE-A14-F05']!),
  'DATE-A15-F08': rtl('Mirrored month, year and decade grids', 'The grids fill from the reading start in every view.', { mode: 'date', display: 'inline', locale: 'ar-SA' }, (h) =>
    offer(h, 'view', ['month', 'year', 'decade']),
  ),
  'DATE-A15-F09': rtl(
    'Time column order',
    'The columns run from the reading start. With columnOrder="locale" the day period sits where the locale writes it: before the hour in ko-KR. The default order is unchanged.',
    { display: 'inline', locale: 'ur-PK', hourCycle: 'h12', columnOrder: 'locale' },
    (h) => {
      offer(h, 'columnOrder', ['locale', 'match-segments', 'mirror']);
      offer(h, 'locale', ['ur-PK', 'ar-EG', 'he-IL', 'ko-KR']);
      offer(h, 'hourCycle', ['h12', 'h23']);
      offer(h, 'withSeconds', [true, false]);
    },
  ),
  'DATE-A15-F10': rtl('Several months', 'The earliest month is at the reading start; monthsPerRow wraps the rest.', { mode: 'date', display: 'inline', numberOfMonths: 2 }, (h) => {
    offer(h, 'numberOfMonths', [1, 2, 3]);
    offer(h, 'monthsPerRow', [1, 2, 3]);
    offer(h, 'pagedNavigation', [true, false]);
  }),
  'DATE-A15-F11': rtl(
    'Arrow keys in the day grid',
    'In visual mode (default) the arrows follow the screen; keyboardMode="logical" makes ArrowRight always the next day.',
    { mode: 'date', display: 'inline' },
    (h) => {
      offer(h, 'keyboardMode', ['visual', 'logical']);
      h.el.addEventListener('keydown', (e) => h.log(`key ${e.key}`));
    },
  ),
  'DATE-A15-F12': rtl('Keys in period grids and time columns', 'Horizontal arrows follow the screen, or the reading-independent order with keyboardMode="logical". Up and Down change time values.', { display: 'inline' }, (h) => {
    offer(h, 'keyboardMode', ['visual', 'logical']);
    offer(h, 'view', ['day', 'month', 'year']);
  }),
  'DATE-A15-F13': rtl(
    'Arrow keys between segments',
    'The arrows go to the segment drawn beside the current one; typing and Backspace follow the order of the fields.',
    { segmentedInput: true, locale: 'ar-EG' },
    (h) => offer(h, 'locale', ['ar-EG', 'he-IL', 'fa-IR', 'en-US']),
  ),
  'DATE-A15-F14': withTime(batch3Demos['DATE-A14-F08']!, { mode: 'date' }),
  'DATE-A15-F15': withTime(batch3Demos['DATE-A14-F09']!, { mode: 'date', numberOfMonths: 2 }),
  'DATE-A15-F16': rtl(
    'Isolation of the shown value',
    'The input isolates its own text. bidiIsolation="on" also isolates it in the layout, "unicode" wraps the shown text in U+2068 and U+2069 until it is edited, "off" does nothing.',
    { locale: 'he-IL', bidiIsolation: 'on', defaultValue: '2024-03-15T10:30:00Z' },
    (h) => offer(h, 'bidiIsolation', ['on', 'auto', 'unicode', 'off']),
  ),
  'DATE-A15-F17': rtl('Titles in a mixed-language picker', 'The title and month headings are isolated and carry the lang of the dates when the labels use another.', { display: 'inline', locale: 'en-US', uiLocale: 'ar' }, (h) => {
    offer(h, 'locale', ['en-US', 'ar-EG', 'he-IL']);
    offer(h, 'uiLocale', ['ar', 'he', 'en']);
  }),
  'DATE-A15-F18': withTime(directionLayoutDemos['DATE-A14-F12']!),
  'DATE-A15-F19': rtl(
    'Clean values',
    'The value, the events and the copied text carry no direction marks, whatever the field shows.',
    { locale: 'ar-EG', bidiIsolation: 'unicode', inputMode: 'freeText', defaultValue: '2024-03-15T10:30:00Z' },
    (h) => {
      const show = (text: unknown) => [...String(text)].filter((c) => /[\u200e\u200f\u061c\u2066-\u2069]/.test(c)).length;
      h.el.addEventListener('war-value-change', (e) => h.log(`value ${String((e as CustomEvent).detail.value)}, marks: ${show((e as CustomEvent).detail.value)}`));
      h.button('Read value', () => h.log(`value ${String(h.el.getValue())}, marks: ${show(h.el.getValue())}`));
    },
  ),
  'DATE-A15-F20': withTime(directionDemos['DATE-A14-F17']!),
  'DATE-A15-F24': withTime(directionLayoutDemos['DATE-A14-F10']!),
  'DATE-A15-F25': rtl(
    'Screen readers in right-to-left languages',
    'Labels and announcements come in ar, he, fa and ur. Check by hand with NVDA, JAWS, VoiceOver and TalkBack: open, move by day and month, select, select a range; each step is spoken in the chosen language, in reading order, with no left or right.',
    { display: 'popup', uiLocale: 'ar', locale: 'ar' },
    (h) => {
      offer(h, 'uiLocale', ['ar', 'he', 'fa', 'ur']);
      offer(h, 'liveRegionPoliteness', ['polite', 'assertive']);
      offer(h, 'selection', ['single', 'range']);
      watch(h, ['announce']);
    },
  ),
  'DATE-A15-F26': rtlGalleryDemo,
};
