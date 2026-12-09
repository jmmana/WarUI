import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A05-F02',
  'Tolerance and threshold settings',
  'threshold ignores small colour changes; tolerance accepts a share of changed pixels.',
  {
    setup: async ({ s, doc, log, button }) => {
      const draw = (changed: boolean) => {
        const canvas = doc.createElement('canvas');
        canvas.width = 200;
        canvas.height = 125;
        const context = canvas.getContext('2d');
        if (!context) return '';
        context.fillStyle = 'steelblue';
        context.fillRect(0, 0, 200, 125);
        context.fillStyle = 'gold';
        context.fillRect(20, 20, 50, 40);
        if (changed) {
          context.fillStyle = 'tomato';
          context.fillRect(130, 70, 40, 30);
        }
        return canvas.toDataURL();
      };
      s.beforeSrc = draw(false);
      s.afterSrc = draw(true);
      button('Strict', async () => {
        s.tolerance = 0;
        log(`passed ${(await s.compare())?.passed}`);
      });
      button('Allow 10%', async () => {
        s.tolerance = 10;
        log(`passed ${(await s.compare())?.passed}`);
      });
      button('Very coarse threshold', async () => {
        s.tolerance = 0;
        s.threshold = 0.9;
        log(`${(await s.compare())?.changed} changed pixels`);
      });
    },
    code: "const draw = (changed: boolean) => {\n  const canvas = doc.createElement('canvas');\n  canvas.width = 200;\n  canvas.height = 125;\n  const context = canvas.getContext('2d');\n  if (!context) return '';\n  context.fillStyle = 'steelblue';\n  context.fillRect(0, 0, 200, 125);\n  context.fillStyle = 'gold';\n  context.fillRect(20, 20, 50, 40);\n  if (changed) {\n    context.fillStyle = 'tomato';\n    context.fillRect(130, 70, 40, 30);\n  }\n  return canvas.toDataURL();\n};\ns.beforeSrc = draw(false);\ns.afterSrc = draw(true);\nbutton('Strict', async () => { s.tolerance = 0; log(`passed ${(await s.compare())?.passed}`); });\nbutton('Allow 10%', async () => { s.tolerance = 10; log(`passed ${(await s.compare())?.passed}`); });\nbutton('Very coarse threshold', async () => { s.tolerance = 0; s.threshold = 0.9; log(`${(await s.compare())?.changed} changed pixels`); });",
  },
);
