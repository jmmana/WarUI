import { demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F11',
  title: 'Copy and action buttons',
  description:
    'Interactive tips expose labelled slotted actions and announce activation feedback.',
  expectedBehavior:
    'Open the tip and activate Copy ID by keyboard or pointer; status feedback appears.',
  controls: [],
  render(target) {
    const { button, tip, doc, output } = demo(target);
    const tooltip = tip(button('Record 7F2A'), {
      interactive: true,
      trigger: 'click focus',
    });
    const copy = doc.createElement('button');
    copy.slot = 'actions';
    copy.textContent = 'Copy ID';
    copy.addEventListener('click', () => {
      void navigator.clipboard?.writeText('7F2A');
    });
    tooltip.append(copy);
    tooltip.addEventListener('war-action', (event) => {
      output(`${(event as CustomEvent).detail.label} activated`);
    });
  },
  source: '<button>Record 7F2A</button><button slot="actions">Copy ID</button>',
  attributes: [
    ['interactive', true],
    ['trigger', 'click focus'],
  ],
  api: [
    {
      kind: 'slot',
      name: 'actions',
      description: 'Keyboard-reachable labelled actions for interactive tips.',
    },
    {
      kind: 'event',
      name: 'war-action',
      description: 'Bubbles when a slotted action is activated.',
    },
  ],
});
