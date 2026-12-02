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
    featureId: 'DIVI-A04-F03',
    title: 'Dark and surface awareness',
    description: 'Use the strong border token on busy surfaces.',
    expectedBehavior: 'The line colour strengthens.',
    controls: [choice('surface', 'Surface', 'strong', ['auto', 'strong'])],
    render(target, { surface }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Surface'],
        ['surface', String(surface)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Surface'],
      ['surface', 'strong'],
    ]),
);
