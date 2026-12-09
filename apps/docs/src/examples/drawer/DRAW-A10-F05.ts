import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F05',
  title: 'Localisable resize handle labels and value text',
  description: 'resize-label names the handle; the value uses the locale.',
  expected: 'The handle label and localized value are logged.',
  attributes: [
    ['resizable', true],
    ['resize-label', 'Redimensionner'],
    ['lang', 'fr'],
  ],
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () => {
      void drawer.updateComplete.then(() => {
        drawer.requestUpdate();
        void drawer.updateComplete.then(() => {
          const handle = drawer.shadowRoot?.querySelector('.handle');
          log(
            `${handle?.getAttribute('aria-label')}: ${handle?.getAttribute('aria-valuetext')}`,
          );
        });
      });
    });
  },
});
