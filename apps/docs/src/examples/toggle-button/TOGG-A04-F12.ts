import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F12',
    title: 'Icon, label and badge alignment',
    description:
      'Leading icon, label, indicator and badge share one vertical centre in every size.',
    expectedBehavior: 'Switch sizes: the parts stay on one line.',
    controls: [choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Filters', [
        ['size', String(v.size)],
        ['icon', '\u2605'],
        ['badge', '12'],
        ['indicator', 'dot'],
        ['default-pressed', true],
      ]);
      target.append(t);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [
      ['icon', '\u2605'],
      ['badge', '12'],
    ]),
);
