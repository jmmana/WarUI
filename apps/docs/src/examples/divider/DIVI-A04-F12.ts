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
    featureId: 'DIVI-A04-F12',
    title: 'Testing helpers',
    description: 'Use inspectDivider() in tests to read state.',
    expectedBehavior: 'The helper returns role, label and state.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Testing'],
        ['label', 'Testing'],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Testing'],
      ['label', 'Testing'],
    ]),
);
