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
    featureId: 'DIVI-A06-F10',
    title: 'Custom templates and slots',
    description: 'Provide a tooltip slot.',
    expectedBehavior: 'The label shows the tooltip text on hover.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Hover me']]);
      const tip = doc.createElement('span');
      tip.slot = 'tooltip';
      tip.textContent = 'More detail';
      el.append(tip);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Hover me']]),
);
