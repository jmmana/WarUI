import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F04',
    title: 'Maximum width and text alignment',
    description: 'Use balanced wrapping and logical alignment for long help.',
    expectedBehavior:
      'Narrow the tooltip and change the alignment. In right-to-left mode, start aligns the text to the right.',
    controls: [
      numeric('width', 'Maximum width in pixels', 180, 90, 330),
      choice('alignment', 'Alignment', 'start', ['start', 'center', 'end']),
      check('rtl', 'Right-to-left'),
    ],
    render(target, { width, alignment, rtl }) {
      const { stage, button, tip } = demo(target);
      stage.dir = rtl === true ? 'rtl' : 'ltr';
      tip(button('Row filters'), {
        maxWidth: Number(width),
        textAlign:
          alignment === 'center' || alignment === 'end' ? alignment : 'start',
        content:
          'Search the active reports by department, reference number, and delivery date.',
        open: true,
      });
    },
  },
  '<button type="button">Row filters</button>',
  [
    ['max-width', '180'],
    ['text-align', 'center'],
    ['content', 'Search the active reports by department and delivery date.'],
  ],
);
