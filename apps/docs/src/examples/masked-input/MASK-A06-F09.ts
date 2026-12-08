import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F09',
  'Interop with other inputs',
  'A select drives the format and a native date picker fills the field, keeping one value.',
  {
    fields: [
      [
        ['preset', 'date'],
        ['lang', 'en-GB'],
      ],
    ],
    setup: ([f], target) => {
      const picker = target.ownerDocument.createElement('input');
      picker.type = 'date';
      picker.setAttribute('aria-label', 'Pick a date');
      picker.addEventListener('change', () =>
        f!.setValue(picker.value.split('-').reverse().join(''), { emit: true }),
      );
      f!.addEventListener('war-complete', (e) => {
        const date = (e as CustomEvent).detail.typed as Date | null;
        if (date)
          picker.value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      });
      target.append(picker);
    },
    readout: state,
    check: {
      run: ([f]) => {
        const p =
          f!.parentElement!.querySelector<HTMLInputElement>(
            'input[type=date]',
          )!;
        p.value = '2030-03-09';
        p.dispatchEvent(new Event('change'));
      },
      expect: 'value=09/03/2030',
    },
  },
);
