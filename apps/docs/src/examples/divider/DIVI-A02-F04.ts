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
    featureId: 'DIVI-A02-F04',
    title: 'Label background and padding',
    description: 'Give the label a surface background so the line looks cut.',
    expectedBehavior: 'The line is hidden behind the label.',
    controls: [check('labelBackground', 'Background', true)],
    render(target, { labelBackground }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Cut']]);
      el.toggleAttribute('label-background', labelBackground === true);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Cut'],
      ['label-background', true],
    ]),
);
