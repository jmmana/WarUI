import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F06',
  'Stepper and checklist list',
  'Progress updates as checklist rows complete.',
  {
    attributes: [
      ['label', 'Release checklist'],
      ['preset', 'checklist'],
    ],
    setup: ({ s }) => {
      s.items = [
        { value: 't', text: 'Tests pass', checked: true },
        { value: 'd', text: 'Docs updated' },
        { value: 'c', text: 'Changelog written' },
      ];
    },
    code: "s.items = [{ value: 't', text: 'Tests pass', checked: true }, { value: 'd', text: 'Docs updated' }, { value: 'c', text: 'Changelog written' }];",
  },
);
