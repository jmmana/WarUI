import type { WarChip } from '@warlockcode/warui';
import {
  check,
  chip,
  chipExample,
  chipSource,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F06',
    title: 'Lazy loading of features',
    description:
      'Registers rarely used features (such as export or advanced editors) so they load only on first use when lazy is enabled, showing a polite placeholder meanwhile and falling back cleanly on error.',
    expectedBehavior:
      'With lazy enabled the feature stays idle until triggered; turning lazy off loads it immediately.',
    controls: [check('lazy', 'Lazy loading', true), check('fail', 'Simulate offline')],
    async render(target, { lazy, fail }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Report'],
        ['lazy', lazy ? 'true' : 'false'],
      ]) as WarChip;
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Load export feature';
      const status = readout(doc, '');
      const refresh = (): void => {
        status.textContent = `features: ${JSON.stringify(el.featureList)} · health: ${el.health}`;
      };
      target.append(row(doc, el, button), status);
      await el.updateComplete;
      el.registerFeature('export', () =>
        fail
          ? Promise.reject(new Error('offline'))
          : Promise.resolve({ format: 'csv' }),
      );
      await el.updateComplete;
      refresh();
      button.addEventListener('click', () => {
        void el.loadFeature('export').then(refresh);
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Report'],
      ['lazy', 'true'],
    ]),
);
