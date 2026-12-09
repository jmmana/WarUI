import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F08',
  'Colour scales and categorical palettes',
  'palette colours the entry icons by group.',
  {
    setup: ({ d, button }) => {
      d.items = [
        { id: 'a', label: 'Revenue', icon: '●', group: 'Money' },
        { id: 'b', label: 'Cost', icon: '●', group: 'Money' },
        { id: 'c', label: 'Visits', icon: '●', group: 'Traffic' },
      ];
      d.palette = ['var(--war-color-primary)', 'var(--war-color-danger)'];
      button('Swap palette', () => {
        d.palette = ['var(--war-color-success)', 'var(--war-color-warning)'];
        void d.show();
      });
    },
    code: "d.items = [{ id: 'a', label: 'Revenue', icon: '●', group: 'Money' }, { id: 'b', label: 'Cost', icon: '●', group: 'Money' }, { id: 'c', label: 'Visits', icon: '●', group: 'Traffic' }];\nd.palette = ['var(--war-color-primary)', 'var(--war-color-danger)'];\nbutton('Swap palette', () => { d.palette = ['var(--war-color-success)', 'var(--war-color-warning)']; void d.show(); });",
  },
);
