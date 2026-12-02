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
    featureId: 'DIVI-A02-F03',
    title: 'Label alignment and offset',
    description: 'Offset the label from the start with a spacing token.',
    expectedBehavior: 'The label moves away from the start.',
    controls: [
      choice('labelOffset', 'Offset', 'md', [
        'none',
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
      ]),
    ],
    render(target, { labelOffset }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Offset'],
        ['label-position', 'start'],
        ['label-offset', String(labelOffset)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Offset'],
      ['label-position', 'start'],
      ['label-offset', 'md'],
    ]),
);
