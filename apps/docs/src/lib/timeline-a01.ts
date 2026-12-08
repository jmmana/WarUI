import {
  check,
  choice,
  releases,
  report,
  scaled,
  timeline,
  titles,
  watch,
} from './timeline-example.js';

export const f01 = timeline({
  id: 'TIMEL-A01-F01',
  title: 'Events from data',
  expected: 'Each object becomes an event; field names are configurable.',
  controls: [check('custom', 'Rows with when/name fields', true)],
  from: (v) =>
    v.custom
      ? {
          dateField: 'when',
          titleField: 'name',
          events: releases.map((e) => ({
            id: e.id,
            when: e.start,
            name: e.title,
          })),
        }
      : { events: releases },
});

export const f02 = timeline({
  id: 'TIMEL-A01-F02',
  title: 'Point events and ranges',
  expected: 'Points have one date, ranges two, ongoing ones run to now.',
  controls: [check('ongoing', 'Build is ongoing', true)],
  from: (v) => ({
    ...scaled,
    events: releases.map((e) =>
      e.id === 'build' && v.ongoing ? { ...e, ongoing: true } : e,
    ),
  }),
});

export const f03 = timeline({
  id: 'TIMEL-A01-F03',
  title: 'Event types and categories',
  expected: 'Types colour and label events; filtering by type hides others.',
  controls: [
    choice('type', 'Show', 'all', ['all', 'work', 'release', 'review']),
  ],
  from: (v) => ({
    showTypes: true,
    types: v.type === 'all' ? undefined : [String(v.type)],
    typeStyles: {
      release: { label: 'Release', color: 'var(--war-color-success)' },
      review: { label: 'Review', color: 'var(--war-color-warning)' },
    },
  }),
});

export const f04 = timeline({
  id: 'TIMEL-A01-F04',
  title: 'Groups and swimlanes',
  expected: 'Each group gets its own lane.',
  controls: [choice('by', 'Group by', 'group', ['group', 'type'])],
  from: (v) => ({ ...scaled, groupBy: v.by }),
});

export const f05 = timeline({
  id: 'TIMEL-A01-F05',
  title: 'Event details and metadata',
  expected: 'Description and metadata show on the card.',
  controls: [check('collapsible', 'Collapse details', false)],
  from: (v) => ({ collapsible: v.collapsible }),
});

export const f06 = timeline({
  id: 'TIMEL-A01-F06',
  title: 'Date and time input formats',
  expected: 'ISO, epoch, Date and day/month/year text are read.',
  controls: [
    choice('input', 'Input', 'dmy', ['iso with time', 'epoch', 'dmy']),
    choice('zone', 'Time zone', 'UTC', ['UTC', 'America/Bogota', 'Asia/Tokyo']),
  ],
  from: (v) => ({
    timeZone: v.zone,
    dateFormat:
      v.input === 'dmy' ? 'dmy' : { dateStyle: 'medium', timeStyle: 'short' },
    events: [
      {
        id: 'x',
        title: 'Parsed event',
        start:
          v.input === 'dmy'
            ? '31/03/2026'
            : v.input === 'epoch'
              ? Date.UTC(2026, 2, 31, 23, 30)
              : '2026-03-31T23:30:00Z',
      },
    ],
  }),
});

export const f07 = timeline({
  id: 'TIMEL-A01-F07',
  title: 'Uncertain and approximate dates',
  expected: 'Dashed borders, a ≈ sign and a shaded window mark doubt.',
  controls: [check('scale', 'Time scale', true)],
  from: (v) => ({
    ...(v.scale ? scaled : {}),
    events: [
      {
        id: 'a',
        title: 'Founded',
        start: '2026-02-01',
        approximate: true,
      },
      {
        id: 'b',
        title: 'First sale',
        start: '2026-03-10',
        uncertain: { from: '2026-02-20', to: '2026-04-05' },
      },
    ],
  }),
});

export const f08 = timeline({
  id: 'TIMEL-A01-F08',
  title: 'Recurring events',
  expected: 'One rule expands into several occurrences.',
  controls: [
    choice('every', 'Every', 'week', ['day', 'week', 'month', 'year']),
    choice('count', 'Count', '4', ['2', '4', '8']),
  ],
  from: (v) => ({
    events: [
      {
        id: 'sync',
        title: 'Team sync',
        start: '2026-03-02',
        recurrence: { every: v.every, count: Number(v.count) },
      },
    ],
  }),
});

export const f09 = timeline({
  id: 'TIMEL-A01-F09',
  title: 'Programmatic updates',
  expected: 'addEvent, updateEvent and removeEvent change the list.',
  setup(c) {
    c.button('addEvent()', () =>
      c.element.addEvent({ title: 'Retro', start: '2026-06-01' }),
    );
    c.button('updateEvent()', () =>
      c.element.updateEvent('beta', { title: 'Public beta' }),
    );
    c.button('removeEvent()', () => c.element.removeEvent('design'));
    watch(c, 'Titles', () => titles(c.element));
    report(c, 'war-change');
  },
});

export const f10 = timeline({
  id: 'TIMEL-A01-F10',
  title: 'Validation and data warnings',
  expected: 'Bad rows are skipped and listed in issues.',
  controls: [check('bad', 'Include bad rows', true)],
  from: (v) => ({
    events: [
      { id: 'ok', title: 'Valid', start: '2026-03-01' },
      ...(v.bad
        ? [
            { id: 'nodate', title: 'No date' },
            { id: 'ok', title: 'Duplicate', start: '2026-03-02' },
            {
              id: 'rev',
              title: 'Ends early',
              start: '2026-03-05',
              end: '2026-03-01',
            },
          ]
        : []),
    ],
  }),
  setup: (c) =>
    void watch(c, 'issues', () =>
      c.element.issues.map((i) => `${i.id}: ${i.message}`).join('\n'),
    ),
});

export const f11 = timeline({
  id: 'TIMEL-A01-F11',
  title: 'Empty and loading states',
  expected: 'No data shows the empty text; loading shows its status.',
  controls: [choice('state', 'State', 'empty', ['ready', 'empty', 'loading'])],
  from: (v) => ({
    events: v.state === 'ready' ? releases : [],
    loading: v.state === 'loading',
  }),
});

export const f12 = timeline({
  id: 'TIMEL-A01-F12',
  title: 'Event ordering and ties',
  expected: 'Equal dates are ordered by length and then title.',
  controls: [choice('sort', 'Sort by', 'date', ['date', 'title', 'type'])],
  from: (v) => ({
    sortBy: v.sort,
    events: [
      { title: 'Zeta', start: '2026-03-01', type: 'a' },
      { title: 'Alpha', start: '2026-03-01', type: 'b' },
      { title: 'Item 10', start: '2026-02-01', type: 'c' },
      { title: 'Item 2', start: '2026-02-01', type: 'c' },
    ],
  }),
});
