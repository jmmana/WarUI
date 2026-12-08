import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F08',
  'IME and composition input',
  'While an input method composes, the mask waits; it applies once composition ends.',
  {
    fields: [[['mask', '****-****']]],
    readout: state,
    check: {
      run: ([f]) => {
        const i = f!.inputElement!;
        i.dispatchEvent(new CompositionEvent('compositionstart'));
        i.value = 'にほん語版';
        i.dispatchEvent(new Event('input'));
        const during = i.value;
        i.dispatchEvent(new CompositionEvent('compositionend'));
        return `during=${during} after=${i.value}`;
      },
      expect: 'during=にほん語版 after=にほん語-版',
    },
  },
);
