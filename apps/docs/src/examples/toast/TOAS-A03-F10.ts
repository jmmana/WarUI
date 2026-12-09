import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F10',
  title: 'Keyboard-Operable Actions and Focus Semantics',
  description:
    'Actions are real buttons and a toast never takes focus on its own.',
  expectedBehavior:
    'Focus stays in the text field. Tab reaches the actions in order; Enter or Space runs them.',
  code: "toast('Invite received', { actions: [accept, decline] });",
  run({ toast, region, button, log }) {
    const field = region.ownerDocument.createElement('input');
    field.setAttribute('aria-label', 'Your note');
    region.before(field);
    button('Show toast', () => {
      field.focus();
      toast('Invite received', {
        duration: 0,
        actions: [
          { id: 'accept', label: 'Accept', onClick: () => log('accept') },
          { id: 'decline', label: 'Decline', onClick: () => log('decline') },
        ],
      });
    });
  },
});
