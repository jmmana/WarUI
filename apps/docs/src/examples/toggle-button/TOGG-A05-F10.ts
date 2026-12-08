import {
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F10',
    title: 'Pressed and unpressed labels',
    description:
      'pressed-label and unpressed-label name each state for the accessible name and the live announcement, such as Show grid and Hide grid.',
    expectedBehavior: 'Toggle and read the new label.',
    controls: [
      {
        name: 'pressed-label',
        label: 'Pressed label',
        type: 'text',
        default: 'Hide grid',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, '', [
        ['pressed-label', String(v['pressed-label'])],
        ['unpressed-label', 'Show grid'],
      ]);
      target.append(t);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [
      ['pressed-label', 'Hide grid'],
      ['unpressed-label', 'Show grid'],
    ]),
);
