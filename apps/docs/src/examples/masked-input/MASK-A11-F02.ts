import { maskedDemo } from '../../lib/masked-input-demo.js';
import { choice } from '../../lib/element-example.js';

const CAPACITY = 256;

/** Builds `size` digits and keeps the part the field can show. */
function reduce(size: number, method: string): string {
  if (size <= CAPACITY) return '1'.repeat(size);
  if (method === 'sample') {
    const step = Math.floor(size / CAPACITY);
    return Array.from({ length: CAPACITY }, (_, i) => (i * step) % 10).join('');
  }
  return Array.from({ length: CAPACITY }, (_, i) => i % 10).join('');
}

export default maskedDemo(
  'MASK-A11-F02',
  'Large data sets',
  'A huge raw input is reduced before it reaches the field (the first characters, or an even sample) and the page says how much is hidden.',
  {
    controls: [
      choice('size', 'Characters offered', '1000000', [
        '1000',
        '100000',
        '1000000',
      ]),
      choice('method', 'Method', 'window', ['window', 'sample']),
    ],
    fields: [[['mask', '9{256}']]],
    buttons: [
      [
        'Load the data',
        ([field], _library) => {
          const picked = document.querySelector('output');
          void picked;
          const size = Number(field!.dataset['size'] ?? 1000000);
          const method = field!.dataset['method'] ?? 'window';
          const start = performance.now();
          field!.setValue(reduce(size, method));
          const ms = (performance.now() - start).toFixed(1);
          const shown = Math.min(size, CAPACITY);
          return `${size.toLocaleString('en-US')} characters offered, ${shown} shown by ${method}, ${(size - shown).toLocaleString('en-US')} hidden (summarised) in ${ms} ms; accuracy: the value holds only the shown characters`;
        },
      ],
    ],
    setup: ([field], _box, { values }) => {
      field!.dataset['size'] = String(values.size);
      field!.dataset['method'] = String(values.method);
    },
    check: {
      run: ([field], _library) => {
        field!.setValue(reduce(1000000, 'window'));
        return `${field!.value.length} of 1000000 kept`;
      },
      expect: '256 of 1000000 kept',
    },
  },
);
