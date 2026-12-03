import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F08',
    title: 'Typed events and API',
    description:
      'Inspect the event contract and watch payloads from the live instance.',
    expectedBehavior:
      'The event selector shows its TypeScript detail type. Create item and the visibility toggle report matching events.',
    controls: [
      choice('event', 'Event', 'war-action', [
        'war-action',
        'war-show',
        'war-hide',
        'war-interaction',
      ]),
    ],
    async render(target, { event }) {
      const view = await native(target);
      const type =
        event === 'war-action'
          ? 'WarEmptyStateActionDetail'
          : event === 'war-interaction'
            ? 'WarEmptyStateInteractionDetail'
            : 'WarEmptyStateVisibilityDetail';
      panel(target, 'Event type').value = `CustomEvent<${type}>`;
      const result = panel(target, 'Event detail');
      for (const name of [
        'war-action',
        'war-show',
        'war-hide',
        'war-interaction',
      ] as const) {
        if (name === event)
          view.addEventListener(name, ({ detail }) => {
            result.value = JSON.stringify(detail);
          });
      }
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = 'Toggle visibility';
      button.onclick = () => {
        if (view.dataset.state === 'hidden') view.show();
        else view.hide();
      };
      target.append(button);
    },
  },
  {
    html: `import type { WarEmptyStateEventMap, WarEmptyStateBinding } from '@warlockcode/warui';

const data: WarEmptyStateBinding<{ id: string }> = { items: [{ id: 'a' }] };
const view = document.querySelector('war-empty-state');
view?.addEventListener('war-action', (event: WarEmptyStateEventMap['war-action']) => {
  console.log(event.detail.action, data.items?.[0]?.id);
});`,
  },
);
