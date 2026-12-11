import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states for screenshot checks, and a local diagnostics panel that sends nothing anywhere.',
  {
    setup: async ({ s, make, stage, button, log }) => {
      const { WarImageViewer } = await import('@warlockcode/warui');
      const states = WarImageViewer.referenceStates;
      s.diagnosticsPanel = true;
      const gallery = stage.ownerDocument.createElement('div');
      gallery.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.5rem';
      stage.append(gallery);
      for (const [name, props] of Object.entries(states)) {
        const cell = stage.ownerDocument.createElement('figure');
        const caption = stage.ownerDocument.createElement('figcaption');
        caption.textContent = name;
        const v = make();
        Object.assign(v, props);
        cell.append(caption, v);
        gallery.append(cell);
      }
      button('Diagnostics', () => log(s.diagnostics()));
      log(`${Object.keys(states).length} reference states`);
    },
    code: 'WarImageViewer.referenceStates; viewer.diagnostics(); // local only',
  },
);
