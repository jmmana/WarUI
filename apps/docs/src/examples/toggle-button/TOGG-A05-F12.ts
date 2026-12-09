import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F12',
    title: 'Development diagnostics',
    description:
      'In development mode an icon-only toggle without a label, aria-label or labelled-by logs one warning.',
    expectedBehavior: 'Open the console: the unnamed toggle reports it once.',
    controls: [check('named', 'Give it a name', false)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, '', [
        ['icon', '\u2605'],
        ...(v.named ? ([['aria-label', 'Favourite']] as const) : []),
      ]);
      log.textContent = v.named
        ? 'Named: no warning'
        : 'Unnamed: check the console in development mode';
      target.append(t, log);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [
      ['icon', '\u2605'],
      ['aria-label', 'Favourite'],
    ]),
);
