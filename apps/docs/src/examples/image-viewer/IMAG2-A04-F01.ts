import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F01',
  'Toolbar layout and customisation',
  'Pick the tools, their order and where the toolbar sits; add your own in slots.',
  {
    attributes: [
      ['tools', 'mine previous next rotate'],
      ['toolbar', 'top'],
    ],
    setup: ({ s, log, button, el }) => {
      const own = el('button', 'My tool', {
        type: 'button',
        slot: 'tool-mine',
      });
      own.addEventListener('click', () => log('my tool'));
      s.append(own);
      button('top', () => {
        s.toolbar = 'top';
      });
      button('bottom', () => {
        s.toolbar = 'bottom';
      });
      button('none', () => {
        s.toolbar = 'none';
      });
    },
    code: "const own = el('button', 'My tool', { type: 'button', slot: 'tool-mine' });\nown.addEventListener('click', () => log('my tool'));\ns.append(own);\nbutton('top', () => { s.toolbar = 'top'; });\nbutton('bottom', () => { s.toolbar = 'bottom'; });\nbutton('none', () => { s.toolbar = 'none'; });",
  },
);
