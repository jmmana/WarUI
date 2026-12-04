import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F03',
    title: 'Border, shadow, and corner radius',
    description:
      'Set surface tokens once and apply the outline to the arrow too.',
    expectedBehavior:
      'Change the radius and toggle the shadow. The arrow and bubble keep the same outline color.',
    controls: [
      numeric('radius', 'Radius in pixels', 12, 0, 28),
      check('shadow', 'Show shadow', true),
    ],
    render(target, { radius, shadow }) {
      const { button, tip } = demo(target);
      const tooltip = tip(button('Card options'), {
        arrow: true,
        content: 'Match this bubble to the card.',
        open: true,
      });
      tooltip.style.setProperty('--war-tooltip-radius', Number(radius) + 'px');
      tooltip.style.setProperty(
        '--war-tooltip-border-color',
        'var(--war-color-primary)',
      );
      tooltip.style.setProperty('--war-tooltip-border-width', '2px');
      if (shadow === true)
        tooltip.style.setProperty(
          '--war-tooltip-shadow',
          '0 0.25rem 0.75rem var(--war-color-outline, CanvasText)',
        );
    },
  },
  '<button type="button">Card options</button>',
  [
    ['arrow', true],
    ['content', 'Match this bubble to the card.'],
  ],
  'war-tooltip { --war-tooltip-radius: 0.75rem; --war-tooltip-border-color: var(--war-color-primary); --war-tooltip-shadow: 0 0.25rem 0.75rem var(--war-color-outline); }',
);
