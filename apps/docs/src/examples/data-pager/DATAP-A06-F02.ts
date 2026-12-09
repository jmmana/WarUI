import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F02',
    title: 'Light, dark and auto themes',
    description: 'theme selects light, dark or the system scheme.',
    expectedBehavior: 'Colours switch immediately.',
    controls: [choice('value', 'Theme', 'dark', ['dark', 'light', 'auto'])],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['theme', String(values.value)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
      ['theme', 'dark'],
    ]),
);
