import { createDirtyTracker } from '@warlockcode/warui-core';
import { dashboardExample, docItems, editedPanels, lines, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F11',
  title: 'Dirty state tracking against a baseline',
  description: 'isDirty compares the layout to a baseline structurally.',
  expectedBehavior: 'Moving a panel away marks the layout dirty; moving it back clears the state. dirtyChange fires only on transitions. Saving or markClean moves the baseline.',
  controls: [sel('steps', 'Sequence', ['edit', 'edit then revert', 'edit then markClean'])],
  api: [{ kind: 'Property', name: 'isDirty', type: 'boolean', description: 'Structural difference from baseline.' }, { kind: 'Event', name: 'dirtyChange', type: '(dirty)', description: 'Fires on transitions only.' }],
  code: `const t = createDirtyTracker(baseline, (dirty) => emit('dirtyChange', dirty));
t.update(current); t.markClean(current);`,
  render(target, v, doc) {
    const events: string[] = [];
    const t = createDirtyTracker(docItems.map((p) => ({ ...p })), (d) => events.push(`dirtyChange ${d}`));
    t.update(editedPanels);
    t.update(editedPanels.map((p) => ({ ...p })));
    if (v.steps === 'edit then revert') t.update(docItems.map((p) => ({ ...p })));
    if (v.steps === 'edit then markClean') t.markClean(editedPanels);
    target.append(lines(doc, 'State', [`isDirty: ${t.isDirty()}`, ...events]));
  },
});
