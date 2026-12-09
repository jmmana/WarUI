import { choice } from './element-example.js';
import {
  modalActions,
  modalArea,
  type ModalDemoContext,
} from './modal-feature-kit.js';
import type { WarModal } from '@warlockcode/warui';

const library = () => import('@warlockcode/warui');
const pause = () => new Promise((resolve) => setTimeout(resolve, 800));
const ok = [{ value: 'ok', label: 'OK' }];

function events(names: string[]) {
  return ({ modal, say }: ModalDemoContext) => {
    const log: string[] = [];
    for (const name of names)
      modal.addEventListener(`war-${name}`, () => {
        log.push(name);
        queueMicrotask(() => say(log.join(' > ')));
      });
  };
}

export const modalA05 = modalArea({
  'MODA-A05-F01': {
    title: 'Result and payload contract',
    behavior: 'Actions report a value; dismissals report only a reason.',
    content: modalActions,
  },
  'MODA-A05-F02': {
    title: 'Modal service and registry',
    behavior: 'The dialog is opened by its registered name.',
    setup({ button, say }) {
      button('Open by name', () => {
        void library().then(async (ui) => {
          ui.registerModal('greet', ({ who }) => ({
            heading: `Hello ${String(who)}`,
            buttons: ok,
          }));
          const { value } = await ui.openModalByName('greet', { who: 'Ana' });
          say(`Result: ${value}.`);
        });
      });
    },
  },
  'MODA-A05-F03': {
    title: 'Queueing and priorities',
    behavior: 'Dialogs show one at a time, urgent first.',
    setup({ button }) {
      button('Queue two', () => {
        void library().then((ui) => {
          void ui.queueModal({ heading: 'Normal', buttons: ok });
          void ui.queueModal(
            { heading: 'Urgent', buttons: ok },
            { priority: 1 },
          );
        });
      });
    },
  },
  'MODA-A05-F04': {
    title: 'Form library integration',
    behavior: 'The form is cleared each time the dialog closes.',
    props: { resetOnClose: true },
    content: `<form><label>Name <input name="name" /></label></form>${modalActions}`,
  },
  'MODA-A05-F05': {
    title: 'Async actions and loading states',
    behavior: 'The first save fails and can be retried; closing is blocked.',
    props: { buttons: [{ value: 'save', label: 'Save' }] },
    setup({ modal }) {
      let attempts = 0;
      modal.onConfirm = async () => {
        await pause();
        if (!attempts++) throw new Error('Network error. Try again.');
      };
    },
  },
  'MODA-A05-F06': {
    title: 'Lazy content loading',
    behavior: 'Content is requested on first open and kept alive.',
    content: '',
    props: {
      keepAlive: true,
      loader: () => pause().then(() => 'Loaded on demand.'),
    },
  },
  'MODA-A05-F07': {
    title: 'Events and lifecycle',
    behavior: 'The status lists the events in order.',
    content: modalActions,
    setup: events(['before-open', 'after-open', 'after-close']),
  },
  'MODA-A05-F08': {
    title: 'Embedding iframes and external content',
    behavior: 'External content runs in a sandboxed frame.',
    content: '',
    props: { frameSrc: 'about:blank', size: 'lg' },
  },
  'MODA-A05-F09': {
    title: 'Print and export of content',
    behavior: 'Print sends the content without controls.',
    content: '<p>Invoice total: 42</p>',
    props: { buttons: [{ value: 'print', label: 'Print', keepOpen: true }] },
    control: [
      choice('layout', 'Layout', 'full', ['full', 'content']),
      (modal, value) => {
        modal.printLayout = value as WarModal['printLayout'];
      },
    ],
    setup({ modal }) {
      modal.addEventListener('war-action', () => modal.print());
    },
  },
  'MODA-A05-F10': {
    title: 'Analytics-free usage hooks',
    behavior: 'Counters stay in the page; nothing is sent.',
    setup({ modal, say, button }) {
      button('Show stats', () => say(JSON.stringify(modal.getStats())));
    },
  },
  'MODA-A05-F11': {
    title: 'Persistence of dismissals',
    behavior: 'After checking the box the dialog stays closed.',
    props: { persistKey: 'docs-dismiss', dontShowAgain: true, dismissDays: 1 },
    setup({ modal, button }) {
      button('Forget choice', () => modal.forget());
      modal.forget();
    },
  },
  'MODA-A05-F12': {
    title: 'Testing and debugging helpers',
    behavior: 'getState() returns a snapshot of the dialog.',
    setup({ modal, say, button }) {
      button('Read state', () => say(JSON.stringify(modal.getState())));
    },
  },
});
