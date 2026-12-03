import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F08',
    title: 'Minimum and maximum size constraints',
    description:
      'min-width, max-width, min-height and max-height bound the stack without wrapper elements.',
    expectedBehavior:
      'The stack enforces the selected width and height bounds.',
    controls: [
      choice('max-width', 'Max width', '520px', ['320px', '520px', '100%']),
      choice('max-height', 'Max height', 'none', ['200px', '360px', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['overflow', 'auto']], 8);
      apply(element, values, ['max-width', 'max-height']);
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['max-width', '520px'],
      ['max-height', '200px'],
      ['overflow', 'auto'],
    ]),
);
