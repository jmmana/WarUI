import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F06',
    title: 'Gradient and fading lines',
    description: 'Lines can fade at one or both ends.',
    expectedBehavior: 'The selected end fades out to transparent.',
    controls: [
      choice('gradient', 'Gradient', 'fade', [
        'none',
        'fade',
        'fade-start',
        'fade-end',
      ]),
    ],
    render(target, { gradient }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['gradient', String(gradient)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['gradient', 'fade']]),
);
