import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F15',
  title: 'Container-Scoped Toast Regions',
  description: 'Keep toasts inside a panel.',
  expectedBehavior:
    'Toasts stay in the panel corner while its content scrolls.',
  code: '<div style="position: relative"><div class="scroller">\u2026</div><war-toaster contained></war-toaster></div>',
  run({ toast, region, button }) {
    const doc = region.ownerDocument;
    const panel = doc.createElement('div');
    panel.style.cssText = 'position:relative;block-size:16rem;border:1px solid';
    const content = doc.createElement('div');
    content.style.cssText = 'block-size:100%;overflow:auto';
    content.tabIndex = 0;
    content.setAttribute('aria-label', 'Panel content');
    content.append(
      ...Array.from({ length: 20 }, (_, i) =>
        Object.assign(doc.createElement('p'), { textContent: `Row ${i + 1}` }),
      ),
    );
    region.setAttribute('contained', '');
    region.before(panel);
    panel.append(content, region);
    button('Show in panel', () =>
      toast('Inside the panel', { duration: 8000 }),
    );
  },
});
