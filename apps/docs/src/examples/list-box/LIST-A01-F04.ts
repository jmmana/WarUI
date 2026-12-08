import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F04',
  'Icons, descriptions and shortcuts',
  'Each option can show an icon, a description and a shortcut.',
  {
    attributes: [['label', 'Actions']],
    setup: ({ s }) => {
      s.items = [
        {
          value: 'new',
          text: 'New file',
          icon: '📄',
          description: 'Start empty',
          meta: 'Ctrl+N',
        },
        {
          value: 'save',
          text: 'Save',
          icon: '💾',
          description: 'Write to disk',
          meta: 'Ctrl+S',
        },
      ];
    },
    code: "s.items = [{ value: 'new', text: 'New file', icon: '📄', description: 'Start empty', meta: 'Ctrl+N' }, { value: 'save', text: 'Save', icon: '💾', description: 'Write to disk', meta: 'Ctrl+S' }];",
  },
);
