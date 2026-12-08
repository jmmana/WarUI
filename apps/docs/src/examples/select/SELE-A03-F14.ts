import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F14',
  'Locked (Non-Removable) and Disabled Tags',
  'A locked value has no remove button and survives clearing.',
  {
    attributes: [multi, ['clearable', true]],
    options: [
      { value: 'owner', label: 'Owner', locked: true },
      { value: 'guest', label: 'Guest' },
    ],
    props: { value: ['owner', 'guest'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
