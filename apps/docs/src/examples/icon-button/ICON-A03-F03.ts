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
    featureId: 'ICON-A03-F03',
    title: 'Loading state',
    description:
      'loading replaces the icon with a spinner, blocks clicks and keeps the size.',
    expectedBehavior:
      'While loading is on, clicks do nothing and the size does not change.',
    controls: [check('loading', 'Loading', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const btn = iconButton(doc, 'Save', [
        ['icon', 'heart'],
        ...(v.loading ? ([['loading', true]] as const) : []),
      ]);
      const log = readout(doc, 'No clicks yet');
      let n = 0;
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = `Clicks: ${++n}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Save'],
      ['icon', 'heart'],
      ['loading', true],
    ]),
);
