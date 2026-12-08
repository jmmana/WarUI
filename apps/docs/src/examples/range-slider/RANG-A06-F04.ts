import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F04',
  'Synchronised charts and tables',
  'A table follows the range as it moves.',
  {
    attributes: [
      ['label', 'Score'],
      ['value', '20,80'],
    ],
    setup: async ({ s, stage, el }) => {
      const rows = [
        ['Ana', 15],
        ['Luis', 42],
        ['Marta', 68],
        ['Juan', 91],
      ] as const;
      const table = el('table');
      stage.append(table);
      const draw = () => {
        const [from, to] = s.getState().raw;
        table.replaceChildren(
          ...rows
            .filter(([, v]) => v >= from! && v <= to!)
            .map(([name, v]) => el('tr', `${name}: ${v}`)),
        );
      };
      s.addEventListener('war-input', draw);
      s.addEventListener('war-change', draw);
      await s.updateComplete;
      draw();
    },
    code: "const rows = [['Ana', 15], ['Luis', 42], ['Marta', 68], ['Juan', 91]] as const;\nconst table = el('table');\nstage.append(table);\nconst draw = () => { const [from, to] = s.getState().raw; table.replaceChildren(...rows.filter(([, v]) => v >= from! && v <= to!).map(([name, v]) => el('tr', `${name}: ${v}`))); };\ns.addEventListener('war-input', draw);\ns.addEventListener('war-change', draw);\nawait s.updateComplete;\ndraw();",
  },
);
