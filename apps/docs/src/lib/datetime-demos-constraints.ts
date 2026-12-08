import { inForm, type Feature } from './datetime-feature.js';

const weekends = { disabledWeekdays: [0, 6] };
const holidays = { disabledDates: ['2024-03-18', '2024-03-19'] };
const maintenance = {
  disabledRanges: [
    { start: '2024-03-20', end: '2024-03-22', reason: 'Office closed.' },
  ],
};

export const constraintDemos: Record<string, Feature> = {
  'DATE-A08-F04': {
    title: 'Disable specific dates',
    behaviour:
      'March 18 and 19 are struck through. Clicking them does nothing; any other day is selected.',
    props: holidays,
  },
  'DATE-A08-F05': {
    title: 'Disable weekdays',
    behaviour: 'Every Saturday and Sunday is blocked in every month.',
    props: weekends,
  },
  'DATE-A08-F06': {
    title: 'Disable date ranges',
    behaviour: 'March 20 to 22 are blocked and name the reason on hover.',
    props: maintenance,
  },
  'DATE-A08-F07': {
    title: 'Predicate-based disabling',
    behaviour:
      'Odd days are blocked by a function, which receives midnight UTC of each day.',
    props: { isDateDisabled: (date: Date) => date.getUTCDate() % 2 === 1 },
  },
  'DATE-A08-F08': {
    title: 'Combining multiple constraints',
    behaviour:
      'Minimum, maximum, weekends, single dates and ranges all apply at once.',
    props: {
      min: '2024-03-04',
      max: '2024-03-29',
      ...weekends,
      ...holidays,
      ...maintenance,
    },
  },
  'DATE-A08-F09': {
    title: 'Disabled-date reasons and styling',
    behaviour:
      'Blocked days carry a title and accessible name with the reason, and a data-reason attribute per rule.',
    props: { ...weekends, ...maintenance },
  },
  'DATE-A08-F10': {
    title: 'Keyboard navigation over disabled dates',
    behaviour:
      'Arrow keys can rest on a blocked day so its reason is read, but Enter does not select it.',
    props: holidays,
  },
  'DATE-A08-F11': {
    title: 'Constraints in month and year views',
    behaviour:
      'In the month view April is disabled because all of its days are blocked.',
    props: {
      startView: 'month',
      disabledRanges: [{ start: '2024-04-01', end: '2024-04-30' }],
    },
  },
  'DATE-A08-F12': {
    title: 'Required validation',
    behaviour:
      'Submitting while empty is blocked by the browser; choosing a date makes the form valid.',
    props: { required: true, defaultValue: undefined, viewDate: 1710460800000 },
    setup: (h) => void inForm(h),
  },
  'DATE-A08-F13': {
    title: 'Unparseable input validation',
    behaviour: 'Type "abc" and leave the field: it is marked invalid.',
    props: { errorMessages: { 'bad-input': 'That is not a date.' } },
  },
  'DATE-A08-F15': {
    title: 'Disabled-date typed input',
    behaviour:
      'Typing 2024-03-18, a blocked day, keeps the text and reports why it is not allowed.',
    props: holidays,
  },
  'DATE-A08-F16': {
    title: 'Validation trigger timing',
    behaviour:
      'The value starts on a blocked day, but the error appears only after you leave the control.',
    props: {
      ...holidays,
      defaultValue: '2024-03-18',
      showValidationOn: 'blur',
    },
  },
  'DATE-A08-F17': {
    title: 'Error messages and localisation',
    behaviour:
      'The built-in message for a blocked date is replaced by Spanish.',
    props: {
      ...holidays,
      defaultValue: '2024-03-18',
      errorMessages: { date: 'Esta fecha no está disponible.' },
    },
  },
  'DATE-A08-F18': {
    title: 'Custom synchronous validators',
    behaviour: 'Days after the 20th are accepted but flagged by a validator.',
    props: {
      validators: [
        (day: string | null) =>
          day && day.slice(8) > '20'
            ? 'Pick a day on or before the 20th.'
            : undefined,
      ],
    },
  },
  'DATE-A08-F19': {
    title: 'Async custom validators',
    behaviour:
      'Each choice is checked after a short delay; Fridays are rejected by the simulated server.',
    props: {
      asyncValidator: async (day: string) => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        return new Date(day).getUTCDay() === 5
          ? 'No capacity on Fridays.'
          : undefined;
      },
    },
  },
  'DATE-A08-F20': {
    title: 'Async availability lookup with loading state',
    behaviour:
      'The visible month shows a loading line, then blocks the booked days. Each month is requested once.',
    props: {
      loadUnavailable: async ({
        year,
        month,
      }: {
        year: number;
        month: number;
      }) => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        const prefix = `${year}-${String(month).padStart(2, '0')}`;
        return [`${prefix}-05`, `${prefix}-12`];
      },
    },
  },
  'DATE-A08-F21': {
    title: 'Availability caching and race handling',
    behaviour:
      'Months already loaded are not requested again; Reload drops the cache and ignores answers still in flight.',
    setup: (h) => {
      let calls = 0;
      h.el.loadUnavailable = async () => {
        h.log(`request ${++calls}`);
        return ['2024-03-05'];
      };
      h.button('Reload availability', () => h.el.reloadAvailability());
    },
    script:
      'picker.loadUnavailable = fetchBookedDays;\npicker.reloadAvailability();',
  },
  'DATE-A08-F22': {
    title: 'Availability errors and retry',
    behaviour:
      'The first request fails and offers Retry; the second one succeeds.',
    setup: (h) => {
      let calls = 0;
      h.el.loadUnavailable = async () => {
        if (++calls === 1) throw new Error('offline');
        return ['2024-03-05'];
      };
    },
    script: 'picker.loadUnavailable = fetchBookedDays;',
  },
  'DATE-A08-F23': {
    title: 'Externally set value that violates constraints',
    behaviour:
      'Code can set a blocked day: it is shown unchanged and marked invalid.',
    props: holidays,
    setup: (h) => {
      h.button('Set 2024-03-18 from code', () => h.el.setValue('2024-03-18'));
    },
    script: "picker.setValue('2024-03-18');",
  },
  'DATE-A08-F24': {
    title: 'Re-validation on constraint change',
    behaviour:
      'Blocking the selected day makes the same value invalid at once.',
    setup: (h) => {
      h.button('Block March 15', () => {
        h.el.disabledDates = ['2024-03-15'];
      });
      h.button('Unblock', () => {
        h.el.disabledDates = [];
      });
    },
    script: "picker.disabledDates = ['2024-03-15'];",
  },
  'DATE-A08-F25': {
    title: 'Validation state API and events',
    behaviour:
      'war-validation reports valid, reason and message each time the state changes.',
    props: holidays,
    setup: (h) => {
      h.button('Check validity', () =>
        h.log(`valid=${h.el.checkValidity()} ${h.el.validationMessage}`),
      );
    },
    script:
      "picker.addEventListener('war-validation', (e) => console.log(e.detail));",
  },
  'DATE-A08-F26': {
    title: 'Native form integration of constraints',
    behaviour: 'A blocked value stops the form from submitting.',
    props: { ...holidays, defaultValue: '2024-03-18' },
    setup: (h) => void inForm(h),
  },
  'DATE-A08-F27': {
    title: 'Shortcuts respect constraints',
    behaviour: 'Today is blocked, so the Today button is disabled.',
    props: {
      showTodayButton: true,
      now: () => Date.UTC(2024, 2, 16, 12),
      ...weekends,
    },
  },
  'DATE-A08-F28': {
    title: 'Timezone-safe constraint comparison',
    behaviour:
      'Rules are calendar days, so the same day stays blocked in Kiritimati (UTC+14).',
    props: { ...holidays, timeZone: 'Pacific/Kiritimati' },
  },
};
