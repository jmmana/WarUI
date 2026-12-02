import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A06-F08',
    title: 'Colour scales and categorical palettes',
    description: 'Pick a tone to preview the palette on the line.',
    expectedBehavior: 'The line takes each tone colour.',
    controls: [
      choice('tone', 'Tone', 'info', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
        'info',
      ]),
    ],
    render(target, { tone }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['tone', String(tone)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['tone', 'info']]),
);
