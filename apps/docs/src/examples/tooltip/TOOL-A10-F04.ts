import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F04',
    title: 'Vue integration',
    description:
      'The Vue component forwards props, slots and emitted events without update loops.',
    expectedBehavior:
      'Switch the model value: the store panel and the tooltip agree after every change.',
    controls: [choice('model', 'Model', 'alpha', ['alpha', 'beta'])],
    render(target, { model }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const store = { text: String(model) };
      const tooltip = tip(button('Vue trigger'), {
        content: store.text,
        openDelay: 0,
      });
      tooltip.addEventListener('war-content-change', () => {
        log.textContent = `Store: ${store.text} | Component: ${tooltip.content}`;
      });
      store.text = `${store.text}!`;
      tooltip.content = store.text;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  'watch(text, (value) => { tip.content = value; });',
);
