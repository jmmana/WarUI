import type { WarBackToTop } from '@warlockcode/warui';
import {
  actionButton,
  backToTop,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F06',
    title: 'Lazy loading of features',
    description:
      'Loads optional features on first use via registerFeature() and loadFeature(), showing a polite placeholder while loading and falling back safely on failure.',
    expectedBehavior:
      'Toggle lazy mode and trigger loading; features load on demand and report their state.',
    controls: [check('lazy', 'Lazy loading', true)],
    async render(target, { lazy }) {
      const doc = target.ownerDocument;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['lazy', lazy ? 'true' : 'false'],
      ]) as WarBackToTop;
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      const sync = () => {
        status.textContent = el.featureList
          .map((f) => `${f.name}: ${f.state} (loads=${f.loads})`)
          .join(' · ');
      };
      el.registerFeature('export-bookmarks', async () => ({ ready: true }));
      const loadBtn = actionButton(doc, 'Load feature', () => {
        void el.loadFeature('export-bookmarks').then(sync);
      });
      target.append(el, loadBtn, status);
      await el.updateComplete;
      sync();
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['lazy', 'true'],
    ]),
);
