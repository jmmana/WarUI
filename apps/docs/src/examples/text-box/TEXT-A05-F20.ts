import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F20',
  'Undo and redo with a mask',
  'Type, then press Ctrl or Cmd+Z and Shift+Ctrl+Z.',
  { attributes: [['mask', '(99) 9999-9999']] },
);
