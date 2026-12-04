import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

const detailTypes: Record<string, string> = {
  'war-toggle': 'WarCollapseToggleDetail',
  'war-before-toggle': 'WarCollapseToggleDetail',
  'war-toggle-request': 'WarCollapseToggleDetail',
  'war-collapse-interaction':
    "Pick<WarCollapseToggleDetail, 'open' | 'source'>",
};

export default frameworkExample(
  {
    featureId: 'COLL-A08-F08',
    title: 'Typed events and API',
    description:
      'Inspect the event contract and watch payloads from the live instance.',
    expectedBehavior:
      'The selector shows the TypeScript detail type. Toggling reports a matching payload.',
    controls: [
      choice('event', 'Event', 'war-toggle', Object.keys(detailTypes)),
    ],
    async render(target, { event }) {
      const name = String(event) as keyof HTMLElementEventMap;
      const view = await native(target);
      panel(target, 'Event type').value =
        `CustomEvent<${detailTypes[String(event)] ?? 'unknown'}>`;
      const result = panel(target, 'Event detail');
      if (
        name === 'war-toggle' ||
        name === 'war-before-toggle' ||
        name === 'war-toggle-request' ||
        name === 'war-collapse-interaction'
      )
        view.addEventListener(name, ({ detail }) => {
          result.value = JSON.stringify(detail);
        });
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = 'Toggle';
      button.onclick = () => void view.toggle();
      target.append(button);
    },
  },
  {
    html: `import type { WarCollapseEventMap } from '@warlockcode/warui/components/collapse/framework';
const panel = document.querySelector('war-collapse')!;
panel.addEventListener('war-toggle', (event: WarCollapseEventMap['war-toggle']) => {
  event.detail.open; // boolean
});`,
  },
);
