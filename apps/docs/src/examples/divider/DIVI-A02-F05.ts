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
    featureId: 'DIVI-A02-F05',
    title: 'Rich label content',
    description: 'Place markup in the default slot.',
    expectedBehavior: 'Custom content replaces the text label.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', []);
      const rich = doc.createElement('strong');
      rich.textContent = 'Custom';
      el.append(rich);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', []),
);
