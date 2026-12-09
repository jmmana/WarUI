import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  check,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F06',
    title: 'Lazy loading of features',
    description:
      'Optional features such as export or batch editors are registered lazily and loaded only when first invoked, showing a polite status placeholder while loading.',
    expectedBehavior:
      'When lazy loading is triggered, the feature loads once on demand and falls back safely if loading fails.',
    controls: [check('loadNow', 'Load export feature', false)],
    async render(target, { loadNow }) {
      const doc = target.ownerDocument;
      const group = groupOf(doc, ['View', 'Export'], [
        ['label', 'Dataset actions'],
        ['lazy', 'true'],
      ]) as WarButtonGroup;
      group.registerFeature('export', async () => ({ format: 'csv' }));
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(group, out);
      await group.updateComplete;
      if (loadNow) {
        await group.loadFeature('export');
      }
      const feature = group.featureList[0];
      out.textContent = `feature: ${feature?.name ?? 'none'} · state: ${feature?.state ?? 'idle'} · loads: ${feature?.loads ?? 0}`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['View', 'Export'],
      [
        ['label', 'Dataset actions'],
        ['lazy', 'true'],
      ],
    ),
);
