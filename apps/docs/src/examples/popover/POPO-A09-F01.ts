import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F01',
  'Right-to-left mirroring',
  'Switch direction: header, close button, footer and start/end placement mirror.',
  {
    attributes: [
      ['placement', 'bottom-start'],
      ['closable', true],
      ['heading', 'מסננים'],
    ],
    setup: ({ pop, button }) => {
      pop.actions = [{ id: 'apply', label: 'החל', severity: 'primary' }];
      for (const dir of ['ltr', 'rtl'])
        button(dir, () => {
          pop.setAttribute('dir', dir);
          void pop.show();
        });
    },
    code: "pop.actions = [{ id: 'apply', label: 'החל', severity: 'primary' }];\nfor (const dir of ['ltr', 'rtl']) button(dir, () => { pop.setAttribute('dir', dir); void pop.show(); });",
  },
);
