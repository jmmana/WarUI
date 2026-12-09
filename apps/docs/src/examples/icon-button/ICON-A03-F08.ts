import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F08',
    title: 'Double click and secondary actions',
    description:
      'secondary enables war-icon-button-secondary on double click, right click and long press (the touch alternative).',
    expectedBehavior: 'Double click, right click or long press the button.',
    controls: [check('secondary', 'Secondary actions', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Try double click or right click');
      const btn = iconButton(doc, 'Item', [
        ['icon', 'star'],
        ['long-press', '500'],
        ...(v.secondary ? ([['secondary', true]] as const) : []),
      ]);
      btn.addEventListener('war-icon-button-secondary', (e) => {
        log.textContent = `Secondary: ${(e as CustomEvent<{ kind: string }>).detail.kind}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Item'],
      ['icon', 'star'],
      ['secondary', true],
      ['long-press', '500'],
    ]),
);
