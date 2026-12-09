import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F12',
  'Descriptions of change over time',
  'A summary of what changed is returned and spoken.',
  {
    attributes: [['label', 'Address']],
    setup: ({ g, log, button }) => {
      g.inputs = [
        { name: 'city', value: 'Cali' },
        { name: 'zip', value: '760001' },
      ];
      button('Move city', () => {
        g.setValue('city', 'Pasto');
        g.setValue('zip', '520001');
      });
      button('describeChanges()', () =>
        log(g.describeChanges() || 'no changes'),
      );
    },
    code: "g.inputs = [{ name: 'city', value: 'Cali' }, { name: 'zip', value: '760001' }];\nbutton('Move city', () => { g.setValue('city', 'Pasto'); g.setValue('zip', '520001'); });\nbutton('describeChanges()', () => log(g.describeChanges() || 'no changes'));",
  },
);
