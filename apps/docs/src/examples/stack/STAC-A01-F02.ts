import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
  text,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F02',
    title: 'Uniform and axis-specific spacing gaps',
    description:
      'gap takes a preset or any CSS length; row-gap and column-gap override it per axis.',
    expectedBehavior:
      'Spacing updates immediately and never leaks outside the stack edges.',
    controls: [
      choice('gap', 'Gap', 'md', ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']),
      text('custom-gap', 'Custom gap (overrides)', ''),
      choice('row-gap', 'Row gap', '', ['', 'xs', 'sm', 'lg']),
      choice('column-gap', 'Column gap', '', ['', 'xs', 'sm', 'lg']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['wrap', true],
        ],
        8,
      );
      element.style.maxInlineSize = '16rem';
      apply(element, values, ['gap', 'row-gap', 'column-gap']);
      if (values['custom-gap'])
        element.setAttribute('gap', String(values['custom-gap']));
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['wrap', true],
      ['gap', 'md'],
      ['row-gap', 'sm'],
      ['column-gap', 'lg'],
    ]),
);
