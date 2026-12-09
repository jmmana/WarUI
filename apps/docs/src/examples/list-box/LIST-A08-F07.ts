import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F07',
  'Brand theming kit',
  'One brand colour builds a theme with contrast results.',
  {
    attributes: [
      ['label', 'Brand'],
      ['value', 'apple'],
    ],
    setup: async ({ s, log, button }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      for (const color of ['#7c3aed', '#0f766e'])
        button(color, () => {
          s.brand = color;
          for (const check of WarListBox.createTheme({ color }).contrast.slice(
            0,
            3,
          ))
            log(
              `${check.name}: ${check.ratio.toFixed(2)} ${check.pass ? 'pass' : 'fail'}`,
            );
        });
    },
    code: "const { WarListBox } = await import('@warlockcode/warui');\nfor (const color of ['#7c3aed', '#0f766e']) button(color, () => { s.brand = color; for (const check of WarListBox.createTheme({ color }).contrast.slice(0, 3)) log(`${check.name}: ${check.ratio.toFixed(2)} ${check.pass ? 'pass' : 'fail'}`); });",
  },
);
