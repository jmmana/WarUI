import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F02',
    title: 'Smooth state transition',
    description:
      'animated and transition-duration (ms) set how colours change; animated="false" and reduced motion switch it off.',
    expectedBehavior: 'The colour change eases over the chosen time.',
    controls: [
      {
        name: 'transition-duration',
        label: 'Duration (ms)',
        type: 'number',
        default: 400,
        min: 0,
        max: 2000,
      },
      check('animated', 'Animated', true),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(
        toggleButton(doc, 'Bold', [
          ['transition-duration', String(v['transition-duration'])],
          ['animated', v.animated ? 'true' : 'false'],
        ]),
      );
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [['transition-duration', '400']]),
);
