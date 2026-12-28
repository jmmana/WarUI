import type { Feature } from './datetime-feature.js';

const base = {
  viewDate: 1710460800000,
  today: 1710460800000,
  announce: true,
  defaultValue: undefined,
};

/** Range, typed input and language demos (DATE-A16). */
export const a11yRangeDemos: Record<string, Feature> = {
  'DATE-A16-F14': {
    title: 'Range selection state announcements',
    behaviour:
      'Pick a start, move with the arrows: the end that would be picked and its length are said. Pick it to confirm the range.',
    props: { ...base, selection: 'range' },
    controls: [
      {
        name: 'rangeLengthUnit',
        label: 'Count in',
        type: 'select',
        default: 'days',
        options: [
          { value: 'days', label: 'days' },
          { value: 'nights', label: 'nights' },
        ],
      },
      {
        name: 'rangePatterns',
        label: 'Patterns in the range',
        type: 'checkbox',
        default: false,
      },
    ],
    setup: (h) => {
      h.el.onAnnounce = ({ message }) => {
        h.log(message);
        return message;
      };
    },
  },
  'DATE-A16-F23': {
    title: 'Typed input assistance and format feedback',
    behaviour:
      'Type 3/4/2024: the preview says how it was read and that day and month could be swapped. Segments are spin buttons.',
    props: {
      ...base,
      parsePreview: true,
      placeholder: 'auto',
      display: 'popup',
      showInput: true,
    },
    controls: [
      {
        name: 'segmented',
        label: 'Segmented input',
        type: 'checkbox',
        default: false,
      },
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'en-US',
        options: [
          { value: 'en-US', label: 'English (US)' },
          { value: 'en-GB', label: 'English (UK)' },
          { value: 'es-ES', label: 'Español' },
        ],
      },
      {
        name: 'format',
        label: 'Format',
        type: 'select',
        default: 'MM/dd/yyyy',
        options: [
          { value: 'MM/dd/yyyy', label: 'month first' },
          { value: 'dd/MM/yyyy', label: 'day first' },
        ],
      },
    ],
  },
  'DATE-A16-F24': {
    title: 'Localised accessibility strings',
    behaviour:
      'Change the language and direction: names and announcements follow, and in right to left the arrows follow what you see.',
    props: { ...base, defaultValue: '2024-03-15', localizedUi: true },
    controls: [
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'es-ES',
        options: [
          { value: 'es-ES', label: 'Español' },
          { value: 'en-US', label: 'English' },
          { value: 'ar-EG', label: 'العربية' },
        ],
      },
      {
        name: 'dir',
        label: 'Direction',
        type: 'select',
        default: 'ltr',
        options: [
          { value: 'ltr', label: 'left to right' },
          { value: 'rtl', label: 'right to left' },
        ],
      },
    ],
    setup: (h) => {
      h.el.onAnnounce = ({ message }) => {
        h.log(message);
        return message;
      };
      h.button('override a message', () => {
        h.el.messages = { ...h.el.messages, previous: 'Mes de atrás' };
      });
    },
    script: "picker.messages = { previous: 'Mes de atrás' };",
  },
};
