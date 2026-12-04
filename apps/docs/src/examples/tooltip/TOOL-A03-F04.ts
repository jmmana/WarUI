import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F04',
  title: 'Icons and status styles',
  description:
    'Status types use a text label and icon as well as a token-based accent.',
  expectedBehavior:
    'Select a status and hover the control. Meaning remains clear without colour.',
  controls: [
    choice('type', 'Status', 'warning', [
      'default',
      'info',
      'success',
      'warning',
      'error',
    ]),
  ],
  render(target, { type }) {
    const { button, tip } = demo(target);
    tip(button('Validation'), {
      type: String(type),
      content: 'The field needs your attention.',
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Validation</button>',
  attributes: [
    ['type', 'warning'],
    ['content', 'The field needs your attention.'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'type',
      type: 'default | info | success | warning | error',
      description: 'Adds a status label, symbol, and semantic accent.',
    },
  ],
});
