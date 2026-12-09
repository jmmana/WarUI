import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F09',
  'Data adapters',
  'adapter converts your own data shape.',
  {
    setup: ({ s, button }) => {
      s.adapter = ((rows: { xs: number[]; ys: number[] }[]) =>
        rows.map((row) => ({
          color: 'currentColor',
          width: 3,
          points: row.xs.map((x, i) => [x, row.ys[i]!, 0.5, i * 16]),
        }))) as never;
      button('Load your shape', () => {
        s.setStrokes([{ xs: [40, 200, 380], ys: [120, 40, 130] }] as never);
      });
    },
    code: "s.adapter = ((rows: { xs: number[]; ys: number[] }[]) => rows.map((row) => ({ color: 'currentColor', width: 3, points: row.xs.map((x, i) => [x, row.ys[i]!, 0.5, i * 16]) }))) as never;\nbutton('Load your shape', () => { s.setStrokes([{ xs: [40, 200, 380], ys: [120, 40, 130] }] as never); });",
  },
);
