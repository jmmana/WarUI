import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F01',
    title: 'Semantic --war-togg-* tokens',
    description:
      'Override height, radius and pressed colours with --war-togg-* custom properties scoped to an instance.',
    expectedBehavior:
      'Adjusting a control updates the button and the CSS output.',
    controls: [
      {
        name: 'height',
        label: 'Height (px)',
        type: 'number',
        default: 36,
        min: 28,
        max: 48,
      },
      {
        name: 'radius',
        label: 'Border radius (px)',
        type: 'number',
        default: 6,
        min: 0,
        max: 24,
      },
      choice('pressed-bg', 'Pressed fill', 'success', [
        'primary',
        'success',
        'warning',
        'danger',
      ]),
      choice('pressed-color', 'Pressed text', 'on-success', [
        'on-primary',
        'on-success',
        'on-warning',
        'on-danger',
      ]),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const a = toggleButton(doc, 'Custom', [['default-pressed', true]]);
      const b = toggleButton(doc, 'Default', [['default-pressed', true]]);
      const css = [
        `--war-togg-height: ${Number(v.height)}px;`,
        `--war-togg-radius: ${Number(v.radius)}px;`,
        `--war-togg-pressed-bg: var(--war-color-${String(v['pressed-bg'])});`,
        `--war-togg-pressed-color: var(--war-color-${String(v['pressed-color'])});`,
      ].join('\n');
      a.setAttribute('style', css.replace(/\n/g, ' '));
      const out = doc.createElement('pre');
      out.textContent = css;
      target.append(a, b, out);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['default-pressed', true]]),
);
