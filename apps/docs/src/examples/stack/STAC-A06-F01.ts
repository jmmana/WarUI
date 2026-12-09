import {
  apply,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A06-F01',
    title: 'Scoped design tokens',
    description:
      'Custom properties --war-stac-gap, --war-stac-padding and --war-stac-radius style a single stack and fall back to the global --war-* tokens.',
    expectedBehavior:
      'The stack takes its gap from --war-stac-gap; other stacks are untouched.',
    controls: [
      choice('token-gap', 'Gap token (--war-stac-gap)', '0.75rem', [
        '0.25rem',
        '0.75rem',
        '1.5rem',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['surface', '']], 3);
      element.style.setProperty('--war-stac-gap', String(values['token-gap']));
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['surface', '']]),
);
