import { diagramPaletteRemember, diagramPalettePersist } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F24',
  title: 'Favorites, recents and storage',
  description: 'diagramPaletteRemember() and diagramPalettePersist() keep palette state.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const store = new Map<string, string>(); const st = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }; let m = diagramPaletteRemember({ favorites: [], recent: [], collapsed: [] }, { favorite: 'rect' }); m = diagramPaletteRemember(m, { used: 'note' }); diagramPalettePersist(st, 'k', m); return diagramPalettePersist(st, 'k'); })());
  },
});
