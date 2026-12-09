import { check, choice } from './element-example.js';
import { modalActions, modalArea } from './modal-feature-kit.js';

export const modalA04 = modalArea({
  'MODA-A04-F03': {
    title: 'Tab order and roving groups',
    behavior: 'Arrow keys move inside the toolbar; Tab follows reading order.',
    content:
      '<div data-war-group role="toolbar" aria-label="Format"><button type="button">Bold</button> <button type="button">Italic</button></div><input aria-label="Text" />',
  },
  'MODA-A04-F04': {
    title: 'Keyboard shortcuts inside modals',
    behavior: 'Ctrl+S saves and closes; the key does not reach the page.',
    props: { shortcuts: { 'ctrl+s': 'save' }, showKeys: true },
    content: '<input aria-label="Draft" />',
  },
  'MODA-A04-F05': {
    title: 'Nested focus return',
    behavior: 'Focus returns layer by layer to each opener.',
    content: '<button type="button" id="more">Open nested</button>',
    setup({ modal, doc }) {
      const child = doc.createElement('war-modal');
      child.heading = 'Nested';
      child.textContent = 'Escape returns to the first dialog.';
      modal.querySelector('#more')!.addEventListener('click', () => {
        modal.after(child);
        child.show();
      });
    },
  },
  'MODA-A04-F06': {
    title: 'Escape and back handling',
    behavior: 'Escape or the browser Back button closes the dialog.',
    control: [
      check('back', 'Close on back', true),
      (modal, value) => {
        modal.closeOnBack = value === true;
      },
    ],
  },
  'MODA-A04-F08': {
    title: 'Focus indicators and visible focus',
    behavior:
      'A token-driven ring shows focus and the field scrolls into view.',
    content: `<input aria-label="First" />${'<p>Line</p>'.repeat(30)}<input aria-label="Last" />`,
  },
  'MODA-A04-F10': {
    title: 'Announcements on open and close',
    behavior: 'A live region announces that the dialog opened and closed.',
    control: [
      choice('level', 'Level', 'polite', ['off', 'polite', 'assertive']),
      (modal, value) => {
        modal.announcements = value as 'off' | 'polite' | 'assertive';
      },
    ],
  },
  'MODA-A04-F11': {
    title: 'Focus on errors',
    behavior: 'Submitting empty fields lists the errors and focuses the first.',
    content:
      '<form method="dialog"><label>Name <input name="name" required /></label> <label>Mail <input name="mail" type="email" required /></label> <button value="save">Save</button></form>',
  },
  'MODA-A04-F12': {
    title: 'Pointer-free alternatives',
    behavior: 'Move and resize handles work with arrow keys.',
    props: { movable: true, resizable: true, showKeys: true },
    content: modalActions,
  },
});
