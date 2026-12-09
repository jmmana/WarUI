import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F01',
    title: 'Right-to-left mirroring',
    description:
      'dir picks the direction; the icon, badge, tooltip and label order mirror in right-to-left.',
    expectedBehavior: 'The layout mirrors completely.',
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Back', [
        ['icon', 'arrow-left'],
        ['badge', '3'],
        ['show-label', true],
        ['tooltip', 'Go back'],
      ]);
      btn.setAttribute('dir', String(v.dir));
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Back'],
      ['icon', 'arrow-left'],
      ['badge', '3'],
      ['show-label', true],
    ]),
);
