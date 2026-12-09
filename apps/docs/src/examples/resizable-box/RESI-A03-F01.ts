import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F01',
  'Wrapping arbitrary slotted content & preserving interactivity during resize',
  'Wraps arbitrary slotted elements (paragraphs, buttons, inputs, previews, or nested components) inside `WarResizableBox` while keeping them visible, interactive, and properly proportioned as dimensions',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      s.replaceChildren(
        el('h4', 'Title'),
        el(
          'p',
          'Slotted paragraph with enough text to wrap onto several lines when the box gets narrower.',
        ),
        el('button', 'A button'),
      );
      button('Drag narrower', async () => {
        await drag(s, 'se', -120, 0);
        log(`content kept: ${s.children.length} children, ${size(s)}`);
      });
    },
    code: "s.replaceChildren(el('h4', 'Title'), el('p', 'Slotted paragraph with enough text to wrap onto several lines when the box gets narrower.'), el('button', 'A button'));\nbutton('Drag narrower', async () => { await drag(s, 'se', -120, 0); log(`content kept: ${s.children.length} children, ${size(s)}`); });",
  },
);
