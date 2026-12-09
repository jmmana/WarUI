import { selectDemo } from '../../lib/select-demo-kit.js';

let role = 'admin';
const watchers = new Set<() => void>();
const setRole = (next: string) => {
  role = next;
  for (const changed of watchers) changed();
};
const allowed = () =>
  role === 'admin'
    ? ['Read', 'Comment', 'Edit', 'Share', 'Delete', 'Audit']
    : ['Read', 'Comment', 'Share'];
const adapter = {
  track(_getter: () => unknown, onChange: () => void) {
    watchers.add(onChange);
    return () => {
      watchers.delete(onChange);
    };
  },
};

export default selectDemo(
  'SELE-A04-F20',
  'Reactive Signal / Getter Source',
  'Options come from a getter over app state. A reactivity adapter reports changes.',
  {
    attributes: [['label', 'Action']],
    props: { options: allowed, reactivityAdapter: adapter },
    state: () => `role: ${role}`,
    actions: {
      'Role: admin': () => setRole('admin'),
      'Role: viewer': () => setRole('viewer'),
      'No adapter': (el) => (el.reactivityAdapter = undefined),
      'With adapter': (el) => (el.reactivityAdapter = adapter),
      'refreshOptions()': (el) =>
        (el as unknown as { refreshOptions(): void }).refreshOptions(),
    },
  },
);
