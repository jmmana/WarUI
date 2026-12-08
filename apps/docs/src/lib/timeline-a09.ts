import {
  check,
  choice,
  releases,
  scaled,
  timeline,
  titles,
  watch,
} from './timeline-example.js';

const locale = (initial: string, options = ['en', 'es', 'ar']) =>
  choice('locale', 'Locale', initial, options);

export const f01 = timeline({
  id: 'TIMEL-A09-F01',
  title: 'Right-to-left mirroring',
  expected: 'Rail, cards and time scale mirror.',
  controls: [
    choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
    check('scale', 'Time scale', true),
  ],
  from: (v) => ({ ...(v.scale ? scaled : {}) }),
  setup({ element, values }) {
    element.dir = String(values.dir);
    element.requestUpdate();
  },
});

export const f02 = timeline({
  id: 'TIMEL-A09-F02',
  title: 'Translatable strings',
  expected: 'Built-in locales plus your overrides.',
  props: { events: [], toolbar: true },
  controls: [locale('es'), check('own', 'Override', false)],
  from: (v) => ({ locale: v.locale }),
  setup({ element, values }) {
    if (values.own) element.setMessages({ empty: 'Agenda libre' });
  },
});

export const f03 = timeline({
  id: 'TIMEL-A09-F03',
  title: 'Locale number formatting',
  expected: 'Metadata numbers use locale separators.',
  controls: [locale('es', ['en', 'es', 'de'])],
  from: (v) => ({
    locale: v.locale,
    events: [
      {
        title: 'Traffic peak',
        start: '2026-03-01',
        meta: { Requests: 1234567.89 },
      },
    ],
  }),
});

export const f04 = timeline({
  id: 'TIMEL-A09-F04',
  title: 'Dates, times and calendars',
  expected: 'Dates follow the calendar, format and zone.',
  controls: [
    choice('calendar', 'Calendar', 'islamic', [
      'gregory',
      'islamic',
      'japanese',
      'buddhist',
    ]),
    choice('style', 'Style', 'long', ['short', 'long', 'full']),
  ],
  from: (v) => ({
    calendar: v.calendar,
    dateFormat: { dateStyle: v.style },
    timeZone: 'UTC',
  }),
});

export const f05 = timeline({
  id: 'TIMEL-A09-F05',
  title: 'Bidirectional text',
  expected: 'Mixed titles are isolated so punctuation stays put.',
  controls: [check('isolate', 'Isolate', true)],
  from: (v) => ({
    isolate: v.isolate,
    events: [{ title: 'إطلاق v2.0 (beta)', start: '2026-03-01' }],
  }),
  setup: (c) =>
    void watch(
      c,
      'Markup',
      () => `<bdi>: ${c.element.shadowRoot!.querySelectorAll('bdi').length}`,
    ),
});

export const f06 = timeline({
  id: 'TIMEL-A09-F06',
  title: 'Numbering systems and digits',
  expected: 'Dates and numbers use the chosen digits.',
  controls: [choice('digits', 'Digits', 'arab', ['latn', 'arab', 'deva'])],
  from: (v) => ({ numberingSystem: v.digits, showStats: true }),
});

export const f07 = timeline({
  id: 'TIMEL-A09-F07',
  title: 'Plural-aware messages',
  expected: 'The count uses the plural form of the language.',
  controls: [locale('ar'), choice('count', 'Events', '2', ['1', '2', '5'])],
  from: (v) => ({
    locale: v.locale,
    showStats: true,
    events: releases.slice(0, Number(v.count)),
  }),
});

export const f08 = timeline({
  id: 'TIMEL-A09-F08',
  title: 'Locale switching at run time',
  expected: 'Changing lang updates text and fires war-locale-change.',
  setup(c) {
    const out = c.panel('Event');
    out.textContent = 'none yet';
    c.element.addEventListener('war-locale-change', (e) => {
      out.textContent = JSON.stringify((e as CustomEvent).detail);
    });
    c.button('Toggle Spanish', () => {
      c.element.lang = c.element.lang === 'es' ? 'en' : 'es';
    });
  },
});

export const f09 = timeline({
  id: 'TIMEL-A09-F09',
  title: 'Currency and unit localisation',
  expected: 'Amounts show as money or measured units.',
  controls: [
    choice('kind', 'Kind', 'EUR', ['USD', 'EUR', 'kilometer', 'mile']),
    locale('es', ['en', 'es', 'de']),
  ],
  from: (v) => ({
    locale: v.locale,
    currency: String(v.kind).length === 3 ? v.kind : '',
    unit: String(v.kind).length === 3 ? '' : v.kind,
    events: [{ title: 'Stage 1', start: '2026-03-01', amount: 1250.5 }],
  }),
});

export const f10 = timeline({
  id: 'TIMEL-A09-F10',
  title: 'Locale-aware sorting and labels',
  expected: 'Titles sort with the rules of the language.',
  controls: [locale('sv', ['en', 'de', 'sv'])],
  from: (v) => ({
    locale: v.locale,
    sortBy: 'title',
    events: ['Zebra', 'Äpple', 'Apple'].map((title) => ({
      title,
      start: '2026-03-01',
    })),
  }),
  setup: (c) => void watch(c, 'Order', () => titles(c.element)),
});

export const f11 = timeline({
  id: 'TIMEL-A09-F11',
  title: 'Pseudo-locale and layout testing',
  expected: 'Built-in strings grow and are bracketed to expose clipping.',
  props: { toolbar: true, showNow: true, collapsible: true },
  controls: [check('pseudo', 'Pseudo-locale', true)],
  from: (v) => ({ pseudoLocale: v.pseudo }),
});

export const f12 = timeline({
  id: 'TIMEL-A09-F12',
  title: 'Vertical and complex scripts',
  expected: 'Tall and joined scripts are not clipped.',
  controls: [choice('height', 'Line height', '1.8', ['1.4', '1.8', '2.2'])],
  props: {
    events: [
      { title: '春の公開リリース', start: '2026-03-01' },
      { title: 'การเปิดตัวผลิตภัณฑ์', start: '2026-04-01' },
      { title: 'إطلاق المنتج', start: '2026-05-01' },
    ],
  },
  setup({ element, values }) {
    element.style.setProperty(
      '--war-timeline-line-height',
      String(values.height),
    );
  },
});
