import {
  check,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F06',
    title: 'Stack dividers',
    description:
      'Adds dividers automatically between children of a stack or row.',
    expectedBehavior:
      'A line appears between neighbouring items; hiding the first item moves the start of the lines with it.',
    controls: [
      check('divider', 'Divider', true),
      check('row', 'Row', false),
      check('hideFirst', 'Hide first item', false),
    ],
    render(target, { divider, row, hideFirst }) {
      const doc = target.ownerDocument;
      const item = (name: string, hidden = false) =>
        host(doc, 'div', hidden ? { hidden: '' } : {}, text(doc, name));
      const attrs: Record<string, string> = {};
      if (divider) attrs.divider = '';
      if (row) attrs.axis = 'row';
      target.append(
        host(
          doc,
          'war-stack',
          attrs,
          item('One', hideFirst),
          item('Two'),
          item('Three'),
        ),
      );
    },
  },
  (frame) => dividerSource(frame, '', []),
);
