import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F10',
    title: 'Debounce and throttle clicks',
    description:
      'throttle ignores clicks for N ms after one; debounce waits N ms after the last click and fires once.',
    expectedBehavior:
      'Click fast: the counter grows far slower than the clicks.',
    controls: [choice('mode', 'Mode', 'throttle', ['throttle', 'debounce'])],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Accepted: 0');
      let n = 0;
      const btn = iconButton(doc, 'Like', [
        ['icon', 'heart'],
        [String(v.mode), '600'],
      ]);
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = `Accepted: ${++n}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
      ['throttle', '600'],
    ]),
);
