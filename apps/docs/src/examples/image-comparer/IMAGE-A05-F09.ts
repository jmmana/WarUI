import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A05-F09',
  'Batch comparison',
  'Compare many pairs in turn and list the outcomes.',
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
      s.pairs = [
        { name: 'changed', before: draw(false), after: draw(true) },
        { name: 'same', before: draw(false), after: draw(false) },
      ];
      button('Run all', async () => {
        for (let i = 0; i < s.pairs.length; i++) {
          s.go(i);
          log(`${s.pairs[i]!.name}: ${(await s.compare())?.score}%`);
        }
      });
    },
    code: "const draw = (changed: boolean) => {\n  const canvas = doc.createElement('canvas');\n  canvas.width = 200;\n  canvas.height = 125;\n  const context = canvas.getContext('2d');\n  if (!context) return '';\n  context.fillStyle = 'steelblue';\n  context.fillRect(0, 0, 200, 125);\n  context.fillStyle = 'gold';\n  context.fillRect(20, 20, 50, 40);\n  if (changed) {\n    context.fillStyle = 'tomato';\n    context.fillRect(130, 70, 40, 30);\n  }\n  return canvas.toDataURL();\n};\ns.beforeSrc = draw(false);\ns.afterSrc = draw(true);\ns.pairs = [{ name: 'changed', before: draw(false), after: draw(true) }, { name: 'same', before: draw(false), after: draw(false) }];\nbutton('Run all', async () => { for (let i = 0; i < s.pairs.length; i++) { s.go(i); log(`${s.pairs[i]!.name}: ${(await s.compare())?.score}%`); } });",
  },
);
