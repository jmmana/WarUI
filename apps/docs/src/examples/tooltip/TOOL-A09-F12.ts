import type { WarTooltip } from '@warlockcode/warui';
import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F12',
  title: 'Vertical and complex scripts',
  description:
    'Vertical writing modes are supported, tall scripts get a line height that avoids clipping and the layout follows the mode.',
  expectedBehavior:
    'Pick a writing mode: the text turns and nothing is clipped.',
  controls: [
    choice('mode', 'Writing mode', 'vertical-rl', [
      'horizontal-tb',
      'vertical-rl',
      'vertical-lr',
      'sideways-rl',
    ]),
    choice('locale', 'Locale', 'ja', ['ja', 'th', 'hi', 'en']),
  ],
  render(target, { mode, locale }) {
    const { button, tip } = demo(target);
    tip(button('Info'), {
      content: 'こんにちは สวัสดี नमस्ते',
      locale: String(locale),
      writingMode: String(mode) as WarTooltip['writingMode'],
      open: true,
    });
  },
  source: '<button>Info</button>',
  attributes: [
    ['writing-mode', 'vertical-rl'],
    ['locale', 'ja'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'writing-mode',
      type: 'horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr',
      description: 'Writing mode of the tooltip text.',
    },
  ],
});
