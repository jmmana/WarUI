import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch10Demos: Record<string, Feature> = {
  'DATE-A10-F21': {
    title: 'Async cell data per visible range',
    behaviour:
      'Prices load for the visible month with a loading note; moving on aborts the stale request, a failure shows Retry, and loaded months are cached.',
    props: {
      ...base,
      cellDataProvider: (
        range: { start: string; end: string },
        signal: AbortSignal,
      ) =>
        new Promise<Record<string, string>>((resolve, reject) => {
          const timer = setTimeout(() => {
            const out: Record<string, string> = {};
            for (let d = 1; d <= 28; d += 1)
              out[`${range.start.slice(0, 8)}${String(d).padStart(2, '0')}`] =
                `$${50 + d}`;
            resolve(out);
          }, 10);
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new Error('aborted'));
          });
        }),
    },
    setup: (h) =>
      h.button('Log range', () =>
        h.log(JSON.stringify(h.el.getVisibleRange())),
      ),
  },
  'DATE-A11-F17': {
    title: 'Week-based year display across year boundaries',
    behaviour:
      'December 2024 with ISO weeks: the row holding 30 Dec shows 2025 as its week-year; getWeekInfo(date) reports it.',
    props: {
      ...base,
      viewDate: Date.UTC(2024, 11, 15),
      defaultValue: '2024-12-15',
      weekStartsOn: 1,
      showWeekNumbers: true,
      weekNumberMode: 'iso',
      showWeekYearHint: 'boundary',
    },
    setup: (h) =>
      h.button('getWeekInfo(30 Dec)', () =>
        h.log(
          JSON.stringify(h.el.getWeekInfo(new Date(Date.UTC(2024, 11, 30)))),
        ),
      ),
  },
};
