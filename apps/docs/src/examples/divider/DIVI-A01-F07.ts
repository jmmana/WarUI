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
    featureId: 'DIVI-A01-F07',
    title: 'Inset and indented dividers',
    description:
      'Inset the line from the start or both sides to align with content.',
    expectedBehavior:
      'The line starts after the inset, mirrored in right-to-left layouts.',
    controls: [choice('inset', 'Inset', 'start', ['none', 'start', 'both'])],
    render(target, { inset }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['inset', String(inset)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['inset', 'start']]),
);
