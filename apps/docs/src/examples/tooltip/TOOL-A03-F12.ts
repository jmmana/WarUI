import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

const rules = JSON.stringify([
  { key: 'role', value: 'admin', content: 'You can manage workspace members.' },
  { key: 'role', value: 'editor', content: 'You can edit workspace content.' },
]);

export default contentExample({
  featureId: 'TOOL-A03-F12',
  title: 'Conditional and contextual tips',
  description:
    'Data-only exact-match rules select contextual copy and fall back to the base content when no rule matches.',
  expectedBehavior:
    'Change the role. The message follows the matching rule or shows general help.',
  controls: [choice('role', 'Role', 'admin', ['admin', 'editor', 'viewer'])],
  render(target, { role }) {
    const { button, tip } = demo(target);
    tip(button('Workspace permissions'), {
      content: 'Ask an administrator for access.',
      rules,
      context: { role: String(role) },
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Workspace permissions</button>',
  attributes: [
    ['content', 'Ask an administrator for access.'],
    ['rules', rules],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'rules',
      type: 'JSON array',
      description: 'Exact-match data rules; arbitrary code is never evaluated.',
    },
    {
      kind: 'property',
      name: 'context',
      type: 'record',
      description: 'Context values tested by each rule.',
    },
  ],
});
