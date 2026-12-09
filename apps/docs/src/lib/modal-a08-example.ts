import { check, choice } from './element-example.js';
import { modalActions, modalArea } from './modal-feature-kit.js';
import type { WarModal } from '@warlockcode/warui';

export const modalA08 = modalArea({
  'MODA-A08-F01': {
    title: 'Design tokens',
    behavior: 'Overriding tokens on the element restyles the dialog.',
    setup({ modal }) {
      modal.style.setProperty('--war-modal-radius', '1.5rem');
      modal.style.setProperty('--war-modal-padding', '2rem');
    },
  },
  'MODA-A08-F03': {
    title: 'High-contrast theme',
    behavior: 'System colours and a thick border raise the contrast.',
    props: { theme: 'high-contrast' },
    content: modalActions,
  },
  'MODA-A08-F04': {
    title: 'Density and size scales',
    behavior: 'Density changes spacing without changing the size preset.',
    content: modalActions,
    control: [
      choice('density', 'Density', 'compact', [
        'compact',
        'normal',
        'comfortable',
      ]),
      (modal, value) => {
        modal.density = value as WarModal['density'];
      },
    ],
  },
  'MODA-A08-F06': {
    title: 'State attributes for styling',
    behavior: 'A page rule styles the dialog while it is busy.',
    content:
      '<style>war-modal[busy]::part(title) { font-style: italic; }</style><p>Busy dialogs have an italic title.</p>',
    control: [
      check('busy', 'Busy'),
      (modal, value) => {
        modal.busy = value === true;
      },
    ],
  },
  'MODA-A08-F07': {
    title: 'Brand theming kit',
    behavior: 'A theme is built from the text colour of the page.',
    props: {
      buttons: [{ value: 'ok', label: 'Primary', variant: 'primary' }],
    },
    setup({ modal, doc }) {
      const computed = doc.defaultView?.getComputedStyle(doc.body).color ?? '';
      const parts = computed.match(/\d+/g)?.slice(0, 3) ?? [];
      if (parts.length === 3)
        modal.brand = `#${parts.map((p) => Number(p).toString(16).padStart(2, '0')).join('')}`;
    },
  },
  'MODA-A08-F08': {
    title: 'Colour scales and categorical palettes',
    behavior: 'The swatches use the palette tokens of the dialog.',
    content: [1, 2, 3, 4]
      .map(
        (n) =>
          `<span style="display:inline-block;width:2rem;height:2rem;background:var(--war-palette-${n})"></span>`,
      )
      .join(''),
    control: [
      choice('palette', 'Palette', 'categorical', [
        'categorical',
        'sequential',
        'diverging',
      ]),
      (modal, value) => {
        modal.palette = value as WarModal['palette'];
      },
    ],
  },
  'MODA-A08-F09': {
    title: 'Typography and number styling',
    behavior: 'Text scales and numbers use tabular figures.',
    content: '<p>1111.11<br />8888.88</p>',
    setup({ modal }) {
      modal.style.setProperty('--war-modal-numeric', 'tabular-nums');
    },
    control: [
      choice('scale', 'Scale', '1.25', ['1', '1.25', '1.5']),
      (modal, value) => {
        modal.fontScale = Number(value);
      },
    ],
  },
  'MODA-A08-F10': {
    title: 'Custom templates and slots',
    behavior: 'A slot replaces the empty state text.',
    props: { empty: true },
    content: '<em slot="empty">No orders yet.</em>',
  },
  'MODA-A08-F11': {
    title: 'Scoped theming and inheritance',
    behavior: 'Only this dialog switches theme; the page is untouched.',
    props: { theme: 'dark' },
  },
  'MODA-A08-F12': {
    title: 'Token export and strict style policies',
    behavior: 'The status lists the token names the dialog reads.',
    setup({ say, button }) {
      button('Export tokens', () => {
        void import('@warlockcode/warui').then((ui) =>
          say(ui.modalTokenNames.join(' ')),
        );
      });
    },
  },
});
