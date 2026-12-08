import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F05',
  'Vertical and stacked groups',
  'The parts line up or stack.',
  {
    attributes: [['label', 'Address']],
    setup: ({ g, button }) => {
      g.inputs = [
        { name: 'street', placeholder: 'Street' },
        { name: 'city', placeholder: 'City' },
      ];
      button(
        'Toggle orientation',
        () =>
          (g.orientation =
            g.orientation === 'vertical' ? 'horizontal' : 'vertical'),
      );
    },
    code: "g.inputs = [{ name: 'street', placeholder: 'Street' }, { name: 'city', placeholder: 'City' }];\nbutton('Toggle orientation', () => (g.orientation = g.orientation === 'vertical' ? 'horizontal' : 'vertical'));",
  },
);
