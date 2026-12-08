import {
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F07',
    title: 'Long press and repeat',
    description:
      'long-press (ms) fires war-icon-button-longpress; repeat (ms) then fires war-icon-button-repeat while held.',
    expectedBehavior: 'Hold the plus button to see the counter climb.',
    controls: [
      {
        name: 'repeat',
        label: 'Repeat (ms)',
        type: 'number',
        default: 150,
        min: 50,
        max: 1000,
      },
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Value: 0');
      let value = 0;
      const btn = iconButton(doc, 'Increase', [
        ['icon', 'plus'],
        ['long-press', '400'],
        ['repeat', String(v.repeat)],
      ]);
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = `Value: ${++value}`;
      });
      btn.addEventListener('war-icon-button-repeat', () => {
        log.textContent = `Value: ${++value}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Increase'],
      ['icon', 'plus'],
      ['long-press', '400'],
      ['repeat', '150'],
    ]),
);
