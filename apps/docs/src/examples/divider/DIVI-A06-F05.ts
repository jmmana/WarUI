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
    featureId: 'DIVI-A06-F05',
    title: 'Exposed parts',
    description: 'Style parts from the page with ::part().',
    expectedBehavior: 'The label part is restyled from outside.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Label']]);
      el.style.cssText = '';
      const sheet = doc.createElement('style');
      sheet.textContent = 'war-divider::part(label){font-style:italic}';
      target.append(sheet);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Label']]),
);
