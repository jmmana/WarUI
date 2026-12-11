import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states for screenshot checks, and a local diagnostics panel that sends nothing anywhere.',
  {
    setup: async ({ s, make, stage, doc, button, log }) => {
      const { WarImageComparer } = await import('@warlockcode/warui');
      const states = WarImageComparer.referenceStates;
      s.diagnosticsPanel = true;
      const gallery = doc.createElement('div');
      gallery.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.5rem';
      stage.append(gallery);
      for (const [name, props] of Object.entries(states)) {
        const cell = doc.createElement('figure');
        const caption = doc.createElement('figcaption');
        caption.textContent = name;
        const c = make();
        Object.assign(c, props);
        cell.append(caption, c);
        gallery.append(cell);
      }
      button('Diagnostics', () => log(s.diagnostics()));
      log(`${Object.keys(states).length} reference states`);
    },
    code: 'WarImageComparer.referenceStates; comparer.diagnostics(); // local only',
  },
);
