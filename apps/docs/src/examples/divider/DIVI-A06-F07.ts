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
    featureId: 'DIVI-A06-F07',
    title: 'Brand theming kit',
    description: 'Override tokens to apply a brand.',
    expectedBehavior: 'Brand colour and radius flow into the label.',
    controls: [],
    render(target, _) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Label']]);
      el.style.setProperty(
        '--war-divider-label-color',
        'var(--war-color-primary)',
      );
      el.style.setProperty(
        '--war-divider-label-radius',
        'var(--war-radius-full)',
      );
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Label']]),
);
