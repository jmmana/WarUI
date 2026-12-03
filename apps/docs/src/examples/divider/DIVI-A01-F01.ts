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
    featureId: 'DIVI-A01-F01',
    title: 'Horizontal divider',
    description: 'A horizontal divider fills the width of its container.',
    expectedBehavior:
      'Switching orientation to horizontal draws a line across the container; an invalid value falls back to horizontal.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    render(target, { orientation }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['orientation', String(orientation)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['orientation', 'horizontal']]),
);
