import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A05-F08',
  'Baseline management',
  'The approved image becomes the baseline for the next comparison.',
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
      button('Compare', async () => {
        const r = await s.compare();
        if (r)
          log(
            `${r.score}% similar, ${r.changed} pixels, ${r.regions.length} region(s), passed ${r.passed}`,
          );
      });
      button('Accept as baseline', () => {
        s.beforeSrc = s.afterSrc;
        s.result = null;
        log('new baseline');
      });
    },
    code: "const draw = (changed: boolean) => {\n  const canvas = doc.createElement('canvas');\n  canvas.width = 200;\n  canvas.height = 125;\n  const context = canvas.getContext('2d');\n  if (!context) return '';\n  context.fillStyle = 'steelblue';\n  context.fillRect(0, 0, 200, 125);\n  context.fillStyle = 'gold';\n  context.fillRect(20, 20, 50, 40);\n  if (changed) {\n    context.fillStyle = 'tomato';\n    context.fillRect(130, 70, 40, 30);\n  }\n  return canvas.toDataURL();\n};\ns.beforeSrc = draw(false);\ns.afterSrc = draw(true);\nbutton('Compare', async () => { const r = await s.compare(); if (r) log(`${r.score}% similar, ${r.changed} pixels, ${r.regions.length} region(s), passed ${r.passed}`); });\nbutton('Accept as baseline', () => { s.beforeSrc = s.afterSrc; s.result = null; log('new baseline'); });",
  },
);
