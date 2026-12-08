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
    featureId: 'STAC-A06-F09',
    title: 'Header and footer slots',
    description:
      'header and footer slots frame the items; they collapse when empty.',
    expectedBehavior: 'Header and footer appear above and below the items.',
    controls: [
      check('header', 'Header', true),
      check('footer', 'Footer', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['surface', '']], 3);
      if (values.header) {
        const header = block(doc, 'Header');
        header.slot = 'header';
        element.append(header);
      }
      if (values.footer) {
        const footer = block(doc, 'Footer');
        footer.slot = 'footer';
        element.append(footer);
      }
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['surface', '']]),
);
