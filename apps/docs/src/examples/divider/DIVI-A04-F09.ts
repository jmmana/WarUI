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
    featureId: 'DIVI-A04-F09',
    title: 'Events and imperative API',
    description: 'Call toggle() or click the label.',
    expectedBehavior:
      'war-divider-toggle fires before war-divider-interaction.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Details'],
        ['collapsible', true],
        ['collapsible', true],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Details'],
      ['collapsible', true],
      ['collapsible', true],
    ]),
);
