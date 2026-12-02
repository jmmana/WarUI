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
    featureId: 'DIVI-A01-F08',
    title: 'Margins and spacing',
    description: 'Set the space around the divider with spacing tokens.',
    expectedBehavior:
      'Content above and below moves apart as the spacing grows.',
    controls: [
      choice('spacing', 'Spacing', 'md', [
        'none',
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
      ]),
    ],
    render(target, { spacing }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['spacing', String(spacing)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['spacing', 'md']]),
);
