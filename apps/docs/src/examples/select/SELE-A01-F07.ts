import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A01-F07',
  title: 'Value, label and key mapping',
  description: 'Property names map each object to its value, label and key.',
  attributes: [
    ['option-value', 'code'],
    ['option-label', 'name'],
    ['option-key', 'code'],
  ],
  options: [
    { code: 'MX', name: 'Mexico' },
    { code: 'CO', name: 'Colombia' },
  ],
});
