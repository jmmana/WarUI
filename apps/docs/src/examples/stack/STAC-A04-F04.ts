import {
  action,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F04',
    title: 'Mobile-first vertical stack to desktop action bar',
    description:
      'Actions stack and stretch on narrow widths and become a right-aligned row on wide ones.',
    expectedBehavior:
      'Buttons stack vertically on mobile and lay out horizontally on desktop.',
    controls: [
      choice('viewport-width', 'Viewport', '360', ['360', '900']),
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['responsive-axis', 'base:column sm:row'],
          ['responsive-align', 'base:stretch sm:center'],
          ['responsive-gap', 'base:sm sm:md'],
          ['justify', 'end'],
          ['viewport-width', String(values['viewport-width'])],
          ['dir', String(values['dir'])],
        ],
        0,
      );
      element.append(
        action(doc, 'Cancel', () => undefined),
        action(doc, 'Save draft', () => undefined),
        action(doc, 'Publish', () => undefined),
      );
      target.append(box(doc, 'max-inline-size:100%;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['responsive-axis', 'base:column sm:row'],
      ['responsive-align', 'base:stretch sm:center'],
      ['justify', 'end'],
    ]),
);
