import { choice } from './element-example.js';
import { modalArea, type ModalDemoContext } from './modal-feature-kit.js';
import type { WarModal } from '@warlockcode/warui';

const library = () => import('@warlockcode/warui');
const picture = (label: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><text x="130" y="95" font-size="40">${label}</text></svg>`)}`;

function run(
  label: string,
  flow: (
    ui: Awaited<ReturnType<typeof library>>,
    context: ModalDemoContext,
  ) => Promise<unknown>,
) {
  return (context: ModalDemoContext) => {
    context.button(label, () => {
      void library()
        .then((ui) => flow(ui, context))
        .then((result) => context.say(`Result: ${JSON.stringify(result)}.`));
    });
  };
}

export const modalA03 = modalArea({
  'MODA-A03-F01': {
    title: 'Alert and confirm presets',
    behavior: 'modalConfirm() resolves true only on the confirm button.',
    setup: run('Confirm preset', (ui) =>
      ui.modalConfirm({ heading: 'Publish?', confirmLabel: 'Publish' }),
    ),
  },
  'MODA-A03-F02': {
    title: 'Prompt dialog',
    behavior: 'An empty name is refused; Cancel returns null.',
    setup: run('Ask a name', (ui) =>
      ui.modalPrompt({
        heading: 'Your name',
        validate: (value) => (value ? '' : 'Type a name.'),
      }),
    ),
  },
  'MODA-A03-F03': {
    title: 'Destructive action confirmation',
    behavior: 'Delete stays disabled until DELETE is typed.',
    props: {
      severity: 'danger',
      dangerLevel: 'type',
      confirmText: 'DELETE',
      defaultAction: 'cancel',
      buttons: [
        { value: 'cancel', label: 'Cancel' },
        { value: 'delete', label: 'Delete', variant: 'danger' },
      ],
    },
  },
  'MODA-A03-F05': {
    title: 'Unsaved changes guard',
    behavior: 'Closing after typing asks whether to discard.',
    content: '<input aria-label="Notes" />',
    setup({ modal }) {
      modal.addEventListener('input', () => {
        modal.dirty = true;
      });
      modal.addEventListener('war-after-close', () => {
        modal.dirty = false;
      });
    },
  },
  'MODA-A03-F06': {
    title: 'Multi-step wizard',
    behavior: 'Next validates the step; values are kept when going back.',
    props: { steps: ['Account', 'Review'] },
    content:
      '<div slot="step-0"><label>Email <input type="email" required /></label></div><div slot="step-1">Check and finish.</div>',
  },
  'MODA-A03-F07': {
    title: 'Media and image viewer dialogs',
    behavior: 'Arrows move between images and plus or minus zoom.',
    content: '',
    props: {
      media: [
        { src: picture('One'), alt: 'One', caption: 'First slide' },
        { src: picture('Two'), alt: 'Two', caption: 'Second slide' },
      ],
    },
  },
  'MODA-A03-F08': {
    title: 'Toast-like and banner modes',
    behavior: 'The notice does not block the page and closes itself.',
    props: { autoClose: 8000, severity: 'info' },
    control: [
      choice('mode', 'Mode', 'toast', ['toast', 'banner']),
      (modal, value) => {
        modal.mode = value as WarModal['mode'];
      },
    ],
  },
  'MODA-A03-F09': {
    title: 'Selection and picker dialogs',
    behavior: 'Search filters and the chosen items are returned.',
    setup: run('Pick fruit', (ui) =>
      ui.modalPick({
        heading: 'Fruit',
        items: ['Apple', 'Mango', 'Pear'],
        multiple: true,
      }),
    ),
  },
  'MODA-A03-F10': {
    title: 'Onboarding and tour dialogs',
    behavior: 'Each step highlights its target and can be skipped.',
    setup(context) {
      context.button('Target', () => undefined).id = 'tour-target';
      run('Start tour', (ui) =>
        ui.modalTour([
          { heading: 'Welcome', text: 'A short tour.' },
          { heading: 'Target', text: 'This button.', target: '#tour-target' },
        ]),
      )(context);
    },
  },
  'MODA-A03-F11': {
    title: 'Cookie and consent style layouts',
    behavior: 'Grouped options start unchecked.',
    setup: run('Ask consent', (ui) =>
      ui.modalConsent(
        [
          { id: 'analytics', label: 'Analytics' },
          { id: 'ads', label: 'Advertising' },
        ],
        { heading: 'Cookies', confirmLabel: 'Save choices' },
      ),
    ),
  },
  'MODA-A03-F12': {
    title: 'Template and slot content',
    behavior: 'The body is rendered from data by a template function.',
    content: '<p>Slotted content</p>',
    props: {
      data: { total: 42 },
      template: (data) => `Total: ${(data as { total: number }).total}`,
    },
  },
});
