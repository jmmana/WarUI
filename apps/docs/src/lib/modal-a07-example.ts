import { choice } from './element-example.js';
import { modalActions, modalArea } from './modal-feature-kit.js';
import type { WarModal, WarModalButton } from '@warlockcode/warui';

const buttons: WarModalButton[] = [
  { value: 'cancel', label: 'Cancel', hint: 'Keeps the file' },
  { value: 'delete', label: 'Delete', variant: 'danger', hint: 'Removes it' },
];

export const modalA07 = modalArea({
  'MODA-A07-F01': {
    title: 'Role and accessible name',
    behavior: 'The dialog is named by its title and described for readers.',
    props: { description: 'Deletes one file. Actions: cancel or delete.' },
    content: modalActions,
  },
  'MODA-A07-F02': {
    title: 'Keyboard map',
    behavior: 'The status lists every key the dialog handles.',
    props: { showKeys: true, shortcuts: { 'alt+s': 'save' } },
    setup({ modal, say, button }) {
      button('List keys', () => say(Object.keys(modal.keymap()).join(', ')));
    },
  },
  'MODA-A07-F03': {
    title: 'Focus management',
    behavior: 'Focus lands on the first field with a visible ring.',
    content: `<input aria-label="Name" />${modalActions}`,
  },
  'MODA-A07-F04': {
    title: 'Screen-reader announcements',
    behavior: 'Changes are announced at the chosen level.',
    control: [
      choice('level', 'Level', 'assertive', ['off', 'polite', 'assertive']),
      (modal, value) => {
        modal.announcements = value as WarModal['announcements'];
      },
    ],
  },
  'MODA-A07-F05': {
    title: 'Data as text alternative',
    behavior: 'A visible sentence says what the chart shows.',
    props: { textAlternative: 'Sales grew from 3 to 9 units.' },
    content: '<meter min="0" max="10" value="9" aria-label="Sales"></meter>',
    setup({ modal, say, button }) {
      button('Describe', () => say(modal.describe()));
    },
  },
  'MODA-A07-F06': {
    title: 'Item-level semantics',
    behavior: 'Each action exposes its position in the set.',
    props: { buttons },
  },
  'MODA-A07-F07': {
    title: 'Pointer-free alternatives',
    behavior: 'Every drag action also works from the keyboard.',
    props: { movable: true, resizable: true },
  },
  'MODA-A07-F08': {
    title: 'Tooltips and hover content',
    behavior: 'Hints show on hover and focus; Escape dismisses them first.',
    props: { buttons },
  },
  'MODA-A07-F09': {
    title: 'High contrast and forced colours',
    behavior: 'Borders and the default action stay visible in forced colours.',
    props: { buttons, defaultAction: 'cancel' },
  },
  'MODA-A07-F10': {
    title: 'Reduced motion',
    behavior: 'Motion follows the system or the manual override.',
    props: { transition: 'zoom' },
    control: [
      choice('motion', 'Motion', 'auto', ['auto', 'reduce', 'full']),
      (modal, value) => {
        modal.motion = value as WarModal['motion'];
      },
    ],
  },
  'MODA-A07-F11': {
    title: 'Touch and magnification',
    behavior: 'Targets are 44px on touch screens and text scales.',
    props: { buttons },
    content: '<p style="font-size: 2em">Large text wraps without clipping.</p>',
  },
  'MODA-A07-F12': {
    title: 'Descriptions of change over time',
    behavior: 'The status summarises what happened to the dialog.',
    setup({ modal, say, button }) {
      button('Summarise', () => say(modal.describeChanges().join('. ')));
    },
  },
});
