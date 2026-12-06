import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F04',
    title: 'Density and size scales',
    description:
      'Density (compact, comfortable, spacious) and size (small, medium, large) are independent. Controls inside the bubble keep a usable target size.',
    expectedBehavior:
      'Change density and size separately. Spacing and text change; buttons inside stay at least 24 pixels.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'medium', ['small', 'medium', 'large']),
    ],
    render(target, { density, size }) {
      const { button, tip, output } = demo(target);
      const tooltip = tip(button('Export'), {
        content: 'Exports every visible row.',
        density: ['compact', 'spacious'].includes(String(density))
          ? (density as 'compact' | 'spacious')
          : 'comfortable',
        size: size === 'small' || size === 'large' ? size : 'medium',
        open: true,
      });
      output(`density ${tooltip.resolvedDensity}, size ${tooltip.size}`);
    },
  },
  '<button type="button">Export</button>',
  [
    ['density', 'compact'],
    ['size', 'large'],
    ['content', 'Exports every visible row.'],
  ],
);
