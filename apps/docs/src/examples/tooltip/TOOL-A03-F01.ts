import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F01',
  title: 'Plain text content',
  description:
    'Plain text stays text, wraps long words, and never parses markup.',
  expectedBehavior:
    'Choose a message. Markup-like text is displayed literally and long text wraps inside the tip.',
  controls: [
    choice('message', 'Message', 'Plain text', [
      'Plain text',
      '<img src=x> literal text',
      'A very long unbroken word that wraps safely',
    ]),
  ],
  render(target, { message }) {
    const { button, tip } = demo(target);
    tip(button('Hover for text'), {
      content: String(message),
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Hover for text</button>',
  attributes: [
    ['content', 'Plain text'],
    ['trigger', 'hover focus'],
  ],
  api: [
    {
      kind: 'property',
      name: 'content',
      type: 'string',
      description: 'Plain text. Markup is escaped and long words wrap.',
    },
  ],
});
