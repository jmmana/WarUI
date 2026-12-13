import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F24',
  'Browser autofill, back-navigation and state restore',
  'restoreState keeps the value across Back and session restore; turn it off to opt out.',
  {
    attributes: [
      ['label', 'Country'],
      ['autocomplete', 'country-name'],
    ],
    form: true,
    options: ['Colombia', 'Mexico', 'Peru'],
    actions: {
      'restore on': (el) => (el.restoreState = true),
      'restore off': (el) => (el.restoreState = false),
      'simulate restore': (el) =>
        (
          el as unknown as { formStateRestoreCallback(s: unknown): void }
        ).formStateRestoreCallback('Peru'),
    },
    state: (el) =>
      `restoreState: ${String(el.restoreState)}, value: ${JSON.stringify(el.getValue())}`,
  },
);
