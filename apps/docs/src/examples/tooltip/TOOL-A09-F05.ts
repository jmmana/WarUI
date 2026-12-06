import { choice, demo, numeric } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F05',
  title: 'Bidirectional text',
  description:
    'Labels are isolated and their direction is detected per label; truncation cuts whole characters and the spoken text stays complete.',
  expectedBehavior:
    'Pick a sample: the order of mixed Arabic, Latin, numbers and punctuation stays stable.',
  controls: [
    choice('sample', 'Sample', 'mixed', ['mixed', 'parentheses', 'emoji']),
    numeric('maxChars', 'Maximum characters', 0, 0, 40),
  ],
  render(target, { sample, maxChars }) {
    const samples: Record<string, string> = {
      mixed: 'مرحبا Warui 2024 (نسخة)',
      parentheses: '(Warui) 5% — ¡listo!',
      emoji: '👨‍👩‍👧‍👦 Warui para familias y equipos',
    };
    const { button, tip } = demo(target);
    tip(button('Label'), {
      content: samples[String(sample)] ?? '',
      maxChars: Number(maxChars),
      open: true,
    });
  },
  source: '<button>Label</button>',
  attributes: [
    ['bidi', 'auto'],
    ['isolate', true],
    ['max-chars', '20'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'bidi',
      type: 'auto | ltr | rtl',
      description: 'Direction of the text, detected per label with auto.',
    },
  ],
});
