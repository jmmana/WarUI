import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F10',
  'Rich text with highlights and mentions',
  'Each highlighted term opens its own card.',
  {
    attributes: [['trigger', 'manual']],
    setup: ({ pop, anchor, stage, el }) => {
      anchor.remove();
      const text = el('p', 'Our ');
      const glossary = {
        SLA: 'Service level agreement',
        '@ana': 'Ana, on call this week',
      };
      for (const [term, meaning] of Object.entries(glossary)) {
        const mark = el('button', term, { type: 'button' });
        mark.addEventListener('click', () => {
          pop.anchor = mark;
          pop.content = meaning;
          void pop.show();
        });
        text.append(mark, ' ');
      }
      text.append('are listed here.');
      stage.prepend(text);
    },
    code: "anchor.remove();\nconst text = el('p', 'Our ');\nconst glossary = { SLA: 'Service level agreement', '@ana': 'Ana, on call this week' };\nfor (const [term, meaning] of Object.entries(glossary)) {\n  const mark = el('button', term, { type: 'button' });\n  mark.addEventListener('click', () => { pop.anchor = mark; pop.content = meaning; void pop.show(); });\n  text.append(mark, ' ');\n}\ntext.append('are listed here.');\nstage.prepend(text);",
  },
);
