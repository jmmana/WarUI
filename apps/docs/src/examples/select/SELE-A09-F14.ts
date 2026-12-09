import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F14',
  'Selectable Group Headers with Tri-State Indicator',
  'Group headings are tri-state checkboxes; disabled options are left alone.',
  {
    attributes: [
      ['label', 'Permissions'],
      ['multiple', true],
    ],
    options: [
      {
        label: 'Files',
        options: [
          'Read',
          'Write',
          { value: 'purge', label: 'Purge', disabled: true },
        ],
      },
      { label: 'Users', options: ['Invite', 'Remove'] },
    ],
    props: { groupSelect: true, value: ['Read'] },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
