import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F12',
  'Translated built-in strings',
  'Buttons, optional mark and messages follow lang="es".',
  {
    attributes: [
      ['lang', 'es'],
      ['label', 'Nombre'],
      ['clearable', true],
      ['copyable', true],
      ['show-optional', true],
      ['default-value', 'Ana'],
    ],
  },
);
