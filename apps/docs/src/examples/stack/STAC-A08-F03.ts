import {
  apply,
  check,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F03',
    title: 'Angular integration',
    description:
      'The Angular wrapper binds the stack attributes to the framework state; the source tabs show the binding.',
    expectedBehavior:
      'Changing a control updates the stack layout and the state panel shows the bound values.',
    controls: [
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
      choice('axis', 'axis', 'column', ['column', 'row']),
      check('divider', 'divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      apply(el, values, ['gap', 'axis', 'divider']);
      const out = readout(
        doc,
        `Angular state: gap=${String(values['gap'])} axis=${String(values['axis'])} divider=${String(values['divider'])}`,
      );
      target.append(el, out);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['gap', 'md'],
      ['divider', true],
    ]),
);
