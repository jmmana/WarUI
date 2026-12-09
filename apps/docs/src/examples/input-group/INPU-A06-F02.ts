import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F02',
  'Separate and combined names',
  'Parts submit under their own names or a name template.',
  {
    attributes: [
      ['label', 'Person'],
      ['name', 'person'],
    ],
    setup: ({ g, log, button }) => {
      g.inputs = [
        { name: 'first', value: 'Ada' },
        { name: 'last', value: 'Lovelace' },
      ];
      const show = () => {
        const data = g.formValue();
        log(
          typeof data === 'string' ? `${g.name}=${data}` : [...data.entries()],
        );
      };
      button('Combined', () => {
        g.nameTemplate = '';
        g.names = undefined;
        show();
      });
      button('Template', () => {
        g.nameTemplate = '{name}[{part}]';
        show();
      });
      button('Explicit names', () => {
        g.names = { first: 'given_name', last: 'family_name' };
        show();
      });
    },
    code: "g.inputs = [{ name: 'first', value: 'Ada' }, { name: 'last', value: 'Lovelace' }];\nconst show = () => { const data = g.formValue(); log(typeof data === 'string' ? `${g.name}=${data}` : [...data.entries()]); };\nbutton('Combined', () => { g.nameTemplate = ''; g.names = undefined; show(); });\nbutton('Template', () => { g.nameTemplate = '{name}[{part}]'; show(); });\nbutton('Explicit names', () => { g.names = { first: 'given_name', last: 'family_name' }; show(); });",
  },
);
