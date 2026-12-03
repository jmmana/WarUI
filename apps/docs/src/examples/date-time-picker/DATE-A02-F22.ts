import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F22',
  title: 'Fiscal quarter and year start',
  description: 'Quarters can follow a fiscal year that starts in any month.',
  expectedBehavior:
    'With fiscalYearStartMonth 4 the Q1 cell covers April to June and the header reads FY with the year chosen by fiscalYearLabel. Selecting Q4 stores January 1 of the following calendar year.',
  controls: [
    select('fiscalYearStartMonth', 'fiscalYearStartMonth', '4', [
      '1',
      '2',
      '4',
      '7',
      '10',
    ]),
    select('fiscalYearLabel', 'fiscalYearLabel', 'start-year', [
      'start-year',
      'end-year',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'fiscalYearStartMonth',
      type: 'number',
      description: '1\u201312.',
    },
    {
      kind: 'Property',
      name: 'fiscalYearLabel',
      type: "'start-year' | 'end-year'",
      description: 'Which calendar year names the fiscal year.',
    },
  ],
  attributes: [
    ['mode', 'quarter'],
    ['fiscal-year-start-month', '4'],
  ],
  props: (v) => ({
    mode: 'quarter',
    valueType: 'date',
    display: 'inline',
    fiscalYearStartMonth: Number(v.fiscalYearStartMonth),
    fiscalYearLabel: v.fiscalYearLabel,
    quarterLabelFormatter:
      Number(v.fiscalYearStartMonth) === 1
        ? undefined
        : (q: number, wall: number) =>
            'Q' +
            q +
            ' ' +
            new Intl.DateTimeFormat('en', {
              month: 'short',
              timeZone: 'UTC',
            }).format(wall),
    defaultValue: new Date('2024-05-17T00:00:00Z'),
  }),
});
