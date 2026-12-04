import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample({
  featureId: 'COLL-A08-F10',
  title: 'Prefix and host container',
  description:
    'Register an isolated tag under a prefix and mount it into an app-owned container.',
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
      name: 'registerCollapse',
      description:
        'Idempotent registration for a prefix and optional CustomElementRegistry. Returns the tag.',
    },
  ],
  async render(target, { prefix, container }) {
    const { registerCollapse } =
      await import('@warlockcode/warui/components/collapse/framework');
    const doc = target.ownerDocument;
    const primary = await native(target, 'Primary app');
    const alternate = doc.createElement(
      registerCollapse({ prefix: String(prefix) }),
    );
    alternate.setAttribute('label', 'Alternate app');
    alternate.textContent = 'Alternate content.';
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
    target.append(first, second, move);
    const output = panel(target, 'Registered tags');
    output.value = `${primary.localName}, ${alternate.localName}`;
  },
});
