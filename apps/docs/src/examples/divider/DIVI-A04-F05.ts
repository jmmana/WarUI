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
    featureId: 'DIVI-A04-F05',
    title: 'Dynamic lists of dividers',
    description: 'Render dividers from an items array.',
    expectedBehavior: 'Each item becomes a labelled divider.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'items']]);
      (el as unknown as { items: unknown }).items = ['Today', 'Yesterday'];
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'items']]),
);
