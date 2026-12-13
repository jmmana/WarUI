import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F02',
  'Multi-framework source tabs synced to live config',
  'snippet returns the current configuration as React, Vue, Angular, Blazor, JS or TS source.',
  [['placeholder', 'Pick fruits']],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      ['React', (f) => ({ source: f.snippet('react') })],
      ['Vue', (f) => ({ source: f.snippet('vue') })],
      ['Angular', (f) => ({ source: f.snippet('angular') })],
      ['Blazor', (f) => ({ source: f.snippet('blazor') })],
      ['TypeScript', (f) => ({ source: f.snippet('ts') })],
    ],
  },
);
