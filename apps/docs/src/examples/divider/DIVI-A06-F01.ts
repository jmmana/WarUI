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
    featureId: 'DIVI-A06-F01',
    title: 'Design tokens',
    description:
      'Style the divider through documented --war-divider-* custom properties.',
    expectedBehavior:
      'Overriding a token on the element changes the label colour without extra specificity.',
    controls: [
      choice('color', 'Label colour', 'neutral', [
        'neutral',
        'danger',
        'primary',
      ]),
    ],
    render(target, { color }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Tokens']]);
      el.style.setProperty(
        '--war-divider-label-color',
        `var(--war-color-${color === 'neutral' ? 'on-surface' : color})`,
      );
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Tokens']]),
);
