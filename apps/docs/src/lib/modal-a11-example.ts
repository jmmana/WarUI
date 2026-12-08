import { check, choice } from './element-example.js';
import { modalArea, type ModalDemoContext } from './modal-feature-kit.js';

const report =
  (label: string, read: (context: ModalDemoContext) => unknown) =>
  (context: ModalDemoContext) => {
    context.button(label, () => context.say(JSON.stringify(read(context))));
  };
export const modalA11 = modalArea({
  'MODA-A11-F01': {
    title: 'Rendering cost and frame budget',
    behavior: 'The status reports the last render against a 16ms budget.',
    setup: report('Diagnostics', ({ modal }) => modal.diagnostics()),
  },
  'MODA-A11-F02': {
    title: 'Large data sets',
    behavior: 'A 2000 item list shows 100 rows, says so, and searches all.',
    setup({ button, say }) {
      button('Pick from 2000', () => {
        void import('@warlockcode/warui').then(async (ui) => {
          const items = Array.from({ length: 2000 }, (_, i) => `Row ${i + 1}`);
          const picked = await ui.modalPick({
            heading: 'Rows',
            items,
            maxRows: 100,
          });
          say(`Result: ${JSON.stringify(picked)}.`);
        });
      });
    },
  },
  'MODA-A11-F03': {
    title: 'Incremental updates and animation',
    behavior: 'Pause freezes the countdown; Resume continues it.',
    props: { autoClose: 30000, noPauseOnHover: true },
    content:
      '<button type="button" id="pause">Pause</button> <button type="button" id="resume">Resume</button>',
    setup({ modal }) {
      modal
        .querySelector('#pause')!
        .addEventListener('click', () => modal.pause());
      modal
        .querySelector('#resume')!
        .addEventListener('click', () => modal.resume());
    },
  },
  'MODA-A11-F04': {
    title: 'Memory and cleanup',
    behavior: 'destroy() removes the element, its lock and its listeners.',
    content: '<button type="button" id="destroy">Destroy</button>',
    setup({ modal, say }) {
      modal.querySelector('#destroy')!.addEventListener('click', () => {
        modal.destroy();
        say('Destroyed.');
      });
    },
  },
  'MODA-A11-F05': {
    title: 'Many instances on one page',
    behavior: 'Closed dialogs build nothing until first opened.',
    props: { lazyParts: true },
  },
  'MODA-A11-F06': {
    title: 'Lazy loading of features',
    behavior: 'A placeholder shows while the content loads.',
    content: '',
    props: {
      loader: () =>
        new Promise((resolve) => setTimeout(() => resolve('Ready.'), 800)),
    },
  },
  'MODA-A11-F07': {
    title: 'Error boundaries and recovery',
    behavior: 'A failed load shows an error with a working Retry.',
    content: '',
    setup({ modal }) {
      let attempts = 0;
      modal.loader = () =>
        attempts++
          ? Promise.resolve('Recovered.')
          : Promise.reject(new Error('Load failed.'));
    },
  },
  'MODA-A11-F08': {
    title: 'Empty, loading and invalid data states',
    behavior: 'Each state replaces the content with a message.',
    control: [
      choice('state', 'State', 'empty', ['empty', 'loading', 'invalid']),
      (modal, value) => {
        modal.empty = value === 'empty';
        modal.loading = value === 'loading';
        modal.invalid = value === 'invalid';
      },
    ],
  },
  'MODA-A11-F09': {
    title: 'Resize and container responsiveness',
    behavior: 'A narrow dialog switches to the compact layout.',
    props: { compactBelow: 480, resizable: true },
  },
  'MODA-A11-F10': {
    title: 'Test hooks and stable selectors',
    behavior: 'The dialog carries a test id and keeps an event log.',
    props: { testId: 'demo-dialog' },
    setup: report('Event log', ({ modal }) => modal.eventLog()),
  },
  'MODA-A11-F11': {
    title: 'Deterministic output and fake time',
    behavior: 'A fixed clock and locale give identical logs.',
    props: { clock: () => 0, locale: 'en' },
    setup: report('Event log', ({ modal }) => modal.eventLog()),
  },
  'MODA-A11-F12': {
    title: 'Visual regression and diagnostics',
    behavior: 'Reference states can be captured one by one.',
    control: [
      check('danger', 'Danger reference state', true),
      (modal, value) => {
        modal.severity = value ? 'danger' : '';
      },
    ],
    setup: report('Diagnostics', ({ modal }) => modal.diagnostics().warnings),
  },
});
