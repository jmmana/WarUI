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
    featureId: 'DIVI-A02-F02',
    title: 'Icon label',
    description: 'Show an icon slot beside the label.',
    expectedBehavior: 'The icon appears beside the text.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Label']]);
      const icon = doc.createElement('span');
      icon.slot = 'icon';
      icon.textContent = '\u2699';
      el.append(icon);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Settings']]),
);
