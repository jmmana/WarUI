import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F07',
    title: 'Opacity and background blur',
    description: 'Adjust a legible surface over a patterned backdrop.',
    expectedBehavior:
      'Change the backdrop opacity and blur. The text stays fully opaque, and unsupported browsers use a solid surface.',
    controls: [
      numeric('opacity', 'Opacity percentage', 94, 92, 100),
      numeric('blur', 'Blur radius in pixels', 6, 0, 24),
    ],
    render(target, { opacity, blur }) {
      const { stage, button, tip } = demo(target);
      stage.style.background =
        'repeating-linear-gradient(135deg, var(--war-color-surface) 0 0.75rem, var(--war-color-primary-container) 0.75rem 1.5rem)';
      stage.style.minHeight = '9rem';
      tip(button('Show details'), {
        opacity: Number(opacity) / 100,
        blurRadius: Number(blur),
        content: 'The text stays readable against the pattern.',
        open: true,
      });
    },
  },
  '<button type="button">Show details</button>',
  [['content', 'The text stays readable against the pattern.']],
  'war-tooltip { --war-tooltip-opacity: 0.94; --war-tooltip-blur: 6px; }',
);
