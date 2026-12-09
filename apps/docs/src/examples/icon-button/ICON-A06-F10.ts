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
    featureId: 'ICON-A06-F10',
    title: 'Custom templates and slots',
    description:
      'The tooltip and empty slots replace the default tooltip text and the empty state; defaults return when the slots are empty.',
    expectedBehavior: 'The custom content replaces the default.',
    controls: [
      check('tooltip', 'Custom tooltip', true),
      check('empty', 'Custom empty content', true),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Help', [['tooltip', 'Default tip']]);
      if (v.tooltip) {
        const tip = doc.createElement('strong');
        tip.slot = 'tooltip';
        tip.textContent = 'Custom tip';
        btn.append(tip);
      }
      if (v.empty) {
        const filler = doc.createElement('span');
        filler.slot = 'empty';
        filler.textContent = '?';
        btn.append(filler);
      }
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Help'],
      ['tooltip', 'Default tip'],
    ]),
);
