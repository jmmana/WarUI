import { choice, check } from './element-example.js';
import { modalActions, modalArea } from './modal-feature-kit.js';
import type { WarModal } from '@warlockcode/warui';

export const modalA01 = modalArea({
  'MODA-A01-F05': {
    title: 'Stacking of several modals',
    behavior: 'Escape closes only the dialog on top.',
    content: '<button type="button" id="more">Open a second dialog</button>',
    setup({ modal, doc }) {
      const second = doc.createElement('war-modal') as WarModal;
      second.heading = 'Confirm';
      second.size = 'sm';
      second.textContent = 'Second layer';
      modal.querySelector('#more')!.addEventListener('click', () => {
        modal.after(second);
        second.show();
      });
    },
  },
  'MODA-A01-F06': {
    title: 'Open and close animations',
    behavior: 'The dialog opens with the selected animation.',
    control: [
      choice('transition', 'Transition', 'zoom', [
        'fade',
        'zoom',
        'slide',
        'none',
      ]),
      (modal, value) => {
        modal.transition = value as WarModal['transition'];
        modal.duration = 300;
      },
    ],
  },
  'MODA-A01-F07': {
    title: 'Modal and non-modal modes',
    behavior: 'In non-modal mode the page stays usable behind the dialog.',
    control: [
      check('nonModal', 'Non-modal', true),
      (modal, value) => {
        modal.nonModal = value === true;
      },
    ],
  },
  'MODA-A01-F08': {
    title: 'Rendering in a portal',
    behavior: 'While open the element is moved to the document body.',
    props: { container: 'body' },
  },
  'MODA-A01-F10': {
    title: 'Programmatic promises',
    behavior: 'result() resolves on Confirm and rejects on dismissal.',
    content: modalActions,
    setup({ modal, say, button }) {
      button('Ask with a promise', () => {
        modal.result().then(
          (value) => say(`Resolved with ${value}.`),
          (error: Error) => say(error.message),
        );
      });
    },
  },
  'MODA-A01-F11': {
    title: 'Auto close and timers',
    behavior:
      'The dialog closes after the countdown; hover or focus pauses it.',
    control: [
      choice('delay', 'Seconds', '10', ['3', '10', '30']),
      (modal, value) => {
        modal.autoClose = Number(value) * 1000;
      },
    ],
  },
  'MODA-A01-F12': {
    title: 'Route-aware modals',
    behavior: 'Opening adds #order-42 to the address and Back closes it.',
    control: [
      check('history', 'Use the address', true),
      (modal, value) => {
        modal.route = value ? 'order-42' : '';
      },
    ],
  },
});
