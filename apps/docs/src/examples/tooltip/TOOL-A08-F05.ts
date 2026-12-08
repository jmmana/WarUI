import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F05',
    title: 'Exposed parts',
    description:
      'Trigger, bubble, header, title, shortcut, content, status, actions, arrow and more are named parts the page can style from outside.',
    expectedBehavior:
      'Pick a part and a style. Only that part changes and the tooltip keeps opening and closing.',
    controls: [
      choice('part', 'Part', 'title', [
        'bubble',
        'title',
        'content',
        'shortcut',
        'arrow',
      ]),
      choice('style', 'Style', 'tint', ['tint', 'bold', 'outline']),
    ],
    render(target, { part, style }) {
      const { doc, button, tip } = demo(target);
      const name = ['bubble', 'title', 'content', 'shortcut', 'arrow'].includes(
        String(part),
      )
        ? String(part)
        : 'title';
      const rules: Record<string, string> = {
        tint: 'background: oklch(70% 0.15 80); color: oklch(20% 0 0);',
        bold: 'font-weight: 800; letter-spacing: 0.04em;',
        outline:
          'outline: 2px dashed oklch(80% 0.15 200); outline-offset: 2px;',
      };
      const sheet = doc.createElement('style');
      sheet.textContent = `.part-demo::part(${name}) { ${rules[String(style)] ?? rules['tint']} }`;
      target.append(sheet);
      const tooltip = tip(button('Save'), {
        title: 'Heads up',
        shortcut: 'mod+s',
        arrow: true,
        content: 'Saves the document.',
        open: true,
      });
      tooltip.classList.add('part-demo');
    },
  },
  '<button type="button">Save</button>',
  [
    ['title', 'Heads up'],
    ['shortcut', 'mod+s'],
    ['content', 'Saves the document.'],
  ],
  'war-tooltip::part(title) {\n  background: oklch(70% 0.15 80);\n}',
);
