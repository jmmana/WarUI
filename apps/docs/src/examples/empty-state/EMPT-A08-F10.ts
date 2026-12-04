import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F10',
    title: 'Prefix and host container',
    description:
      'Register an isolated tag and mount it into an app-owned container.',
    expectedBehavior:
      'Both tags act independently. Moving the alternate view leaves the previous container empty.',
    controls: [
      choice('prefix', 'Alternate prefix', 'example-a', [
        'example-a',
        'example-b',
      ]),
      choice('container', 'Initial container', 'first', ['first', 'second']),
    ],
    api: [
      {
        kind: 'Function',
        name: 'registerEmptyState',
        description:
          'Performs idempotent registration for a prefix and optional CustomElementRegistry.',
      },
    ],
    async render(target, { prefix, container }) {
      const { registerEmptyState } =
        await import('@warlockcode/warui/components/empty-state/framework');
      const doc = target.ownerDocument;
      const primary = await native(target, 'Primary app');
      const alternate = doc.createElement(
        registerEmptyState({ prefix: String(prefix) }),
      );
      alternate.setAttribute('type', 'first-use');
      alternate.title = 'Alternate app';
      const first = doc.createElement('section');
      first.setAttribute('aria-label', 'First container');
      const second = doc.createElement('section');
      second.setAttribute('aria-label', 'Second container');
      (container === 'first' ? first : second).append(alternate);
      const move = doc.createElement('button');
      move.type = 'button';
      move.textContent = 'Move alternate view';
      move.onclick = () =>
        (alternate.parentElement === first ? second : first).append(alternate);
      target.append(move, first, second);
      const output = panel(target, 'App action log');
      for (const view of [primary, alternate]) {
        view.addEventListener('war-action', ({ detail }) => {
          output.value = `${view.title}: ${detail.action}`;
        });
      }
    },
  },
  {
    html: `import { registerEmptyState } from '@warlockcode/warui/components/empty-state/framework';
const tag = registerEmptyState({ prefix: 'my-app' });
const view = document.createElement(tag);
container.append(view);
// On unmount, remove the element from the app's container.
view.remove();`,
  },
);
