import { check, choice } from './element-example.js';
import { modalArea, type ModalDemoContext } from './modal-feature-kit.js';
import type { WarModal, WarModalButton } from '@warlockcode/warui';

const buttons: WarModalButton[] = [{ value: 'ok', label: 'OK' }];
const locale = (values: string[]) =>
  [
    choice('locale', 'Locale', values[0]!, values),
    (modal: WarModal, value: string | boolean | number) => {
      modal.locale = String(value);
      modal.autoClose = 60000;
    },
  ] as const;

function formatted(
  render: (ui: typeof import('@warlockcode/warui'), locale: string) => string,
) {
  return ({ modal }: ModalDemoContext) => {
    modal.addEventListener('war-before-open', () => {
      void import('@warlockcode/warui').then((ui) => {
        modal.textContent = render(ui, modal.locale || 'en');
      });
    });
  };
}

export const modalA09 = modalArea({
  'MODA-A09-F01': {
    title: 'Right-to-left mirroring',
    behavior: 'The header, buttons and text mirror.',
    props: { buttons },
    content: '<p>مرحبا</p>',
    setup({ modal }) {
      modal.setAttribute('dir', 'rtl');
    },
  },
  'MODA-A09-F02': {
    title: 'Translatable strings',
    behavior: 'Built-in texts follow the locale or your messages.',
    props: { dontShowAgain: true },
    control: [...locale(['es', 'en'])],
  },
  'MODA-A09-F03': {
    title: 'Locale number formatting',
    behavior: 'The number follows the locale.',
    control: [...locale(['de', 'en', 'es'])],
    setup: formatted((ui, tag) =>
      ui.modalFormat(1234567.8, { type: 'number' }, tag),
    ),
  },
  'MODA-A09-F04': {
    title: 'Dates, times and calendars',
    behavior: 'The date follows the locale and time zone.',
    control: [...locale(['es', 'en-US', 'ar-SA-u-ca-islamic'])],
    setup: formatted((ui, tag) =>
      ui.modalFormat(
        new Date(0),
        { type: 'date', dateStyle: 'full', timeZone: 'UTC' },
        tag,
      ),
    ),
  },
  'MODA-A09-F05': {
    title: 'Bidirectional text',
    behavior: 'Mixed-direction titles are isolated and read correctly.',
    props: { heading: 'ملف report.pdf (2)' },
  },
  'MODA-A09-F06': {
    title: 'Numbering systems and digits',
    behavior: 'The countdown uses the chosen digits.',
    props: { autoClose: 60000 },
    control: [
      choice('digits', 'Digits', 'arab', ['arab', 'latn', 'deva']),
      (modal, value) => {
        modal.numberingSystem = String(value);
      },
    ],
  },
  'MODA-A09-F07': {
    title: 'Plural-aware messages',
    behavior: 'The countdown changes between singular and plural.',
    props: { autoClose: 3000, noPauseOnHover: true },
  },
  'MODA-A09-F08': {
    title: 'Locale switching at run time',
    behavior: 'The button switches language while the dialog is open.',
    content: '<button type="button" id="switch">English / Español</button>',
    props: { dontShowAgain: true },
    setup({ modal }) {
      modal.querySelector('#switch')!.addEventListener('click', () => {
        modal.locale = modal.locale === 'es' ? 'en' : 'es';
      });
    },
  },
  'MODA-A09-F09': {
    title: 'Currency and unit localisation',
    behavior: 'Currency and units are placed as the locale expects.',
    control: [...locale(['de', 'en-US', 'ja'])],
    setup: formatted((ui, tag) =>
      [
        ui.modalFormat(
          42,
          { type: 'number', style: 'currency', currency: 'EUR' },
          tag,
        ),
        ui.modalFormat(
          12,
          { type: 'number', style: 'unit', unit: 'kilometer' },
          tag,
        ),
      ].join(' · '),
    ),
  },
  'MODA-A09-F10': {
    title: 'Locale-aware sorting and labels',
    behavior: 'Names sort with the rules of the locale.',
    control: [...locale(['sv', 'de'])],
    setup: formatted((ui, tag) =>
      ui.modalSort(['Öl', 'Zon', 'Apa'], tag).join(', '),
    ),
  },
  'MODA-A09-F11': {
    title: 'Pseudo-locale and layout testing',
    behavior: 'Built-in texts expand and are bracketed.',
    props: { dontShowAgain: true, autoClose: 60000 },
    control: [
      check('pseudo', 'Pseudo-locale', true),
      (modal, value) => {
        modal.pseudoLocale = value === true;
      },
    ],
  },
  'MODA-A09-F12': {
    title: 'Vertical and complex scripts',
    behavior: 'The dialog flows vertically.',
    content: '<p>縦書きの文章です。</p>',
    control: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'vertical-rl',
        'vertical-lr',
      ]),
      (modal, value) => {
        modal.writingMode = value as WarModal['writingMode'];
      },
    ],
  },
});
