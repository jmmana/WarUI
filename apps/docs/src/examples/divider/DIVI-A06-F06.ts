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
    featureId: 'DIVI-A06-F06',
    title: 'State attributes for styling',
    description: 'Read state from data-state and :state().',
    expectedBehavior: 'The data-state value updates as the divider changes.',
    controls: [check('collapsible', 'Collapsible', true)],
    render(target, { collapsible }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'State'],
        ['collapsible', collapsible === true],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'State'],
      ['collapsible', true],
    ]),
);
