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
    featureId: 'DIVI-A06-F11',
    title: 'Scoped theming and inheritance',
    description: 'Nest a dark divider inside a light container.',
    expectedBehavior: 'Only the scoped divider changes theme.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Scoped'],
        ['theme', 'dark'],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Scoped'],
      ['theme', 'dark'],
    ]),
);
