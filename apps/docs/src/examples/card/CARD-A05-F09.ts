import { cardActionsExample, check } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F09',
  title: 'Keyboard shortcuts for actions',
  expectedBehavior:
    'Focus a button in the card and press E (Edit) or Mod+S (Save): the action runs. Keys typed in an input are ignored.',
  controls: [check('shortcut-hints', 'Show hints', true)],
  attrs: ['shortcut-hints'],
  markup:
    '<label slot="body">Note <input /></label><p slot="footer" data-status>Focus a button and press E.</p>',
  props: () => ({
    primaryAction: { id: 'save', label: 'Save', shortcut: 'Mod+S' },
    secondaryActions: [{ id: 'edit', label: 'Edit', shortcut: 'E' }],
  }),
});
