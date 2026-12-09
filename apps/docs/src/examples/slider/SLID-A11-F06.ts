import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  check,
  preformatted,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F06',
    title: 'Lazy loading of features',
    description:
      'Loads rare feature modules on demand via dynamic import(), renders a polite placeholder while loading, and falls back gracefully on network failure.',
    expectedBehavior:
      'Triggering an optional feature loads its module on demand or falls back safely if offline.',
    controls: [check('lazy', 'Lazy loading enabled', true)],
    render(target, { lazy }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Modular slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['lazy', Boolean(lazy)],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, 'Click a button to load an optional feature module.');
      const statePre = preformatted(doc);
      const refresh = () => {
        statePre.textContent = JSON.stringify(el.getState().lazyFeatures, null, 2);
      };

      const loadZoomBtn = actionButton(doc, 'Load zoom module', async () => {
        const status = await el.loadFeature('zoom');
        out.textContent = `zoom status=${status}`;
        refresh();
      });
      const failBtn = actionButton(doc, 'Simulate offline load', async () => {
        el.lazyLoader = () => Promise.reject(new Error('Offline'));
        const status = await el.loadFeature('export');
        out.textContent = `export status=${status} (fallback preserved slider)`;
        el.lazyLoader = null;
        refresh();
      });

      void el.updateComplete.then(refresh);
      target.append(stack(doc, el, row(doc, loadZoomBtn, failBtn), out, statePre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Modular slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['lazy', Boolean(frame.lazy)],
      ['show-value', true],
    ]),
);
