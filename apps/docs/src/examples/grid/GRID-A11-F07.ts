import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let show = () => {};\nconst { selection, demo } = mountSelectDemo(target, { selection: { onSelectionChanged: () => show() } });\nconst list = demo.output('Selected ids', 'none');\nshow = () => (list.textContent = selection.getSelectedIds().join(', ') || 'none');\ndemo.button('Select 1, 2, 3', () => selection.set(['1', '2', '3']));\ndemo.button('Toggle 2', () => selection.toggle('2'));\ndemo.button('Clear', () => selection.clear());";

export default {
  featureId: 'GRID-A11-F07',
  title: 'Programmatic selection API',
  description:
    "Exposes imperative methods to read and change the selection from application code. This supports external controls, deep links, and syncing the selection with other UI. All methods respect the selectability rules and emit change events with an 'api' source.",
  expectedBehavior: 'The buttons change the selection and the list shows it.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'set', description: 'Replaces the selection.' },
    { kind: 'Method', name: 'toggle', description: 'Flips one row.' },
    { kind: 'Method', name: 'clear', description: 'Empties it.' },
    { kind: 'Method', name: 'getSelectedIds', description: 'Reads it.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let show = () => {};
    const { selection, demo } = mountSelectDemo(target, {
      selection: { onSelectionChanged: () => show() },
    });
    const list = demo.output('Selected ids', 'none');
    show = () =>
      (list.textContent = selection.getSelectedIds().join(', ') || 'none');
    demo.button('Select 1, 2, 3', () => selection.set(['1', '2', '3']));
    demo.button('Toggle 2', () => selection.toggle('2'));
    demo.button('Clear', () => selection.clear());
  },
} satisfies Example;
