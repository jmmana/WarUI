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
    featureId: 'DIVI-A02-F11',
    title: 'Collapsible divider',
    description: 'Toggle a section by activating the label.',
    expectedBehavior:
      'The toggle exposes aria-expanded and fires war-divider-toggle.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Details'],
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
    ]),
);
