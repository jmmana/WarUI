import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F09',
  'Schema-driven groups',
  'The group renders from a schema object.',
  {
    attributes: [['label', '']],
    setup: ({ g, button }) => {
      g.schema = {
        label: 'Server',
        prefix: 'ssh://',
        fields: [
          { name: 'host', placeholder: 'host' },
          { name: 'port', type: 'number', value: '22', width: '5rem' },
        ],
      };
      button(
        'Another schema',
        () =>
          (g.schema = {
            label: 'Size',
            suffix: 'px',
            fields: [
              { name: 'w', placeholder: 'width' },
              { name: 'h', placeholder: 'height' },
            ],
          }),
      );
    },
    code: "g.schema = { label: 'Server', prefix: 'ssh://', fields: [{ name: 'host', placeholder: 'host' }, { name: 'port', type: 'number', value: '22', width: '5rem' }] };\nbutton('Another schema', () => (g.schema = { label: 'Size', suffix: 'px', fields: [{ name: 'w', placeholder: 'width' }, { name: 'h', placeholder: 'height' }] }));",
  },
);
