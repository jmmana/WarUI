import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch13Demos: Record<string, Feature> = {
  'DATE-A11-F15': {
    title: 'Week selection with disabled dates',
    behaviour:
      'weekSelectionPolicy decides what happens when a week holds a disabled day: include selects all seven, clamp reports only the enabled days, reject refuses the click and announces why.',
    props: {
      ...base,
      mode: 'week',
      weekSelectionPolicy: 'reject',
      disabledDates: ['2024-03-20'],
    },
    setup: (h) => {
      h.el.addEventListener('war-week-select', (e: Event) => {
        const d = (e as CustomEvent).detail as {
          rejected: boolean;
          dates: Date[];
          reason?: string;
        };
        h.log(
          `${d.rejected ? 'rejected ' + d.reason : 'ok'} ${d.dates.length} days`,
        );
      });
      for (const p of ['include', 'clamp', 'reject'])
        h.button(p, () => {
          h.el.weekSelectionPolicy = p;
        });
    },
  },
  'DATE-A11-F16': {
    title: 'Keyboard navigation for week cells',
    behaviour:
      'With selectable week numbers, ArrowLeft from the first day moves to the week cell, Up and Down move between weeks (crossing months), Right or Home returns to the row, End goes to its last day.',
    props: {
      ...base,
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
    },
  },
  'DATE-A11-F21': {
    title: '52/53-week fiscal calendars',
    behaviour:
      'fiscalCalendarType 52-53 with end month January, end weekday Saturday and rule nearest. getFiscalYears lists years of 52 or 53 weeks; getFiscalInfo gives the fiscal year, week and period of a day.',
    props: {
      ...base,
      fiscalCalendarType: '52-53',
      fiscalYearEndMonth: 1,
      fiscalYearEndWeekday: 6,
      fiscalYearEndRule: 'nearest',
      showFiscalPeriods: true,
    },
    setup: (h) => {
      h.button('List fiscal years', () => {
        for (const y of h.el.getFiscalYears(6, 2020))
          h.log(`FY${y.fiscalYear} ${y.start}..${y.end} ${y.weeks}w`);
      });
      h.button('Info for selected day', () =>
        h.log(JSON.stringify(h.el.getFiscalInfo('2024-03-15'))),
      );
    },
  },
  'DATE-A11-F22': {
    title: 'Fiscal period patterns',
    behaviour:
      'fiscalPeriodPattern splits a 52/53-week year into twelve periods (4-4-5, 4-5-4, 5-4-4); the first day of each period carries a P marker and selectFiscalPeriod selects the whole period as a range.',
    props: {
      ...base,
      selection: 'range',
      fiscalCalendarType: '52-53',
      fiscalYearEndMonth: 1,
      fiscalYearEndWeekday: 6,
      showFiscalPeriods: true,
    },
    setup: (h) => {
      h.el.addEventListener('war-fiscal-period-select', (e: Event) =>
        h.log(JSON.stringify((e as CustomEvent).detail)),
      );
      for (const p of ['4-4-5', '4-5-4', '5-4-4'])
        h.button(p, () => {
          h.el.fiscalPeriodPattern = p;
        });
      h.button('Select P3 FY2024', () => h.el.selectFiscalPeriod(2024, 3));
    },
  },
  'DATE-A14-F09': {
    title: 'Range hover preview in RTL',
    behaviour:
      'After the start is chosen, hovering or focusing another day previews the band and fires range-preview with logical start, end and backward; previewOnFocus turns the keyboard preview off.',
    props: { ...base, selection: 'range', dir: 'rtl', previewOnFocus: true },
    setup: (h) => {
      h.el.setRange('2024-03-12');
      h.el.addEventListener('war-range-preview', (e: Event) =>
        h.log(JSON.stringify((e as CustomEvent).detail)),
      );
      h.button('Toggle previewOnFocus', () => {
        h.el.previewOnFocus = !h.el.previewOnFocus;
      });
    },
  },
  'DATE-A14-F10': {
    title: 'Logical CSS properties throughout',
    behaviour:
      'Styles use inline-start and inline-end only, so --war-dp-cell-padding-inline-start pads the right edge in rtl and the left in ltr; data-debug-edges outlines the start edge solid and the end edge dotted.',
    props: { ...base, dir: 'rtl' },
    setup: (h) => {
      h.button('Pad inline-start', () =>
        h.el.style.setProperty('--war-dp-cell-padding-inline-start', '0.5rem'),
      );
      h.button('Toggle edges', () => h.el.toggleAttribute('data-debug-edges'));
      h.button('Toggle direction', () =>
        h.el.setAttribute(
          'dir',
          h.el.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl',
        ),
      );
    },
  },
};
