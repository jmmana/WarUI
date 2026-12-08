import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F03',
  'Start and end adornments',
  'Fixed text, slotted icons and action buttons sit at both ends with consistent spacing.',
  {
    fields: [
      [
        ['preset', 'phone'],
        ['prefix-text', '+1'],
      ],
    ],
    props: () => ({
      actions: [
        {
          name: 'contacts',
          label: 'Pick from contacts',
          glyph: '☎',
          when: 'always',
        },
      ],
    }),
    setup: ([f], _, { report }) => {
      const flag = f!.ownerDocument.createElement('span');
      flag.slot = 'prefix';
      flag.textContent = '🇺🇸';
      f!.append(flag);
      f!.addEventListener('war-action', (e) => {
        f!.setValue('5550100142');
        report(`action=${(e as CustomEvent).detail.name} ${f!.value}`);
      });
    },
    check: {
      run: ([f]) => {
        root(f!)
          .querySelector<HTMLButtonElement>('[part~="action-contacts"]')!
          .click();
      },
      expect: 'action=contacts (555) 010-0142',
    },
  },
);
