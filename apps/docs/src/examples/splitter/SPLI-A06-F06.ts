import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F06',
  'Image and map with side panel',
  'A large drawing keeps filling its pane next to a fixed side panel.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const drawing = el('div', '', { 'data-title': 'Map' });
      drawing.innerHTML =
        '<svg viewBox="0 0 100 60" role="img" aria-label="Map" style="inline-size:100%;block-size:100%"><rect width="100" height="60" fill="currentColor" opacity="0.1"/><path d="M0 40 30 20 55 35 100 10" fill="none" stroke="currentColor"/></svg>';
      s.replaceChildren(
        drawing,
        el('div', 'Place details', {
          'data-title': 'Details',
          'data-size': '180px',
          'data-collapsible': '',
        }),
      );
      button('Wider container', async () => {
        s.style.inlineSize = '720px';
        await new Promise((done) => setTimeout(done, 150));
        sizes();
      });
      button('Narrower', async () => {
        s.style.inlineSize = '440px';
        await new Promise((done) => setTimeout(done, 150));
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst drawing = el('div', '', { 'data-title': 'Map' });\ndrawing.innerHTML = '<svg viewBox=\"0 0 100 60\" role=\"img\" aria-label=\"Map\" style=\"inline-size:100%;block-size:100%\"><rect width=\"100\" height=\"60\" fill=\"currentColor\" opacity=\"0.1\"/><path d=\"M0 40 30 20 55 35 100 10\" fill=\"none\" stroke=\"currentColor\"/></svg>';\ns.replaceChildren(drawing, el('div', 'Place details', { 'data-title': 'Details', 'data-size': '180px', 'data-collapsible': '' }));\nbutton('Wider container', async () => { s.style.inlineSize = '720px'; await new Promise((done) => setTimeout(done, 150)); sizes(); });\nbutton('Narrower', async () => { s.style.inlineSize = '440px'; await new Promise((done) => setTimeout(done, 150)); sizes(); });",
  },
);
