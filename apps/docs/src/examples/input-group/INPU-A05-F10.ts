import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F10',
  'Colour field',
  'The swatch and the text stay in sync in hex or rgb.',
  {
    attributes: [
      ['label', 'Brand colour'],
      ['pattern', 'color'],
    ],
    setup: ({ g, button }) => {
      g.values = { swatch: '#3366ff', color: '#3366ff' };
      for (const format of ['hex', 'rgb'] as const)
        button(format, () => {
          g.colorFormat = format;
          g.setValue(
            'swatch',
            g.values.swatch === '#3366ff' ? '#22aa66' : '#3366ff',
          );
        });
    },
    code: "g.values = { swatch: '#3366ff', color: '#3366ff' };\nfor (const format of ['hex', 'rgb'] as const) button(format, () => { g.colorFormat = format; g.setValue('swatch', g.values.swatch === '#3366ff' ? '#22aa66' : '#3366ff'); });",
  },
);
