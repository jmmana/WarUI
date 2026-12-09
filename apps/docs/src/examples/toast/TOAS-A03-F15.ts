import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F15',
  title: 'Click-Through Behaviour',
  description: 'Let pointer events pass through the toast body to the page.',
  expectedBehavior:
    'With click-through on, clicking the toast text reaches the button under it, while the toast button still works.',
  code: '<war-toaster click-through></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('click-through', '');
    const tile = region.ownerDocument.createElement('button');
    tile.textContent = 'Page tile under the toast';
    tile.style.cssText =
      'position:fixed;inset-block-end:0;inset-inline-end:0;inline-size:24rem;block-size:8rem';
    tile.onclick = () => log('the tile got the click');
    region.before(tile);
    button('Show toast', () =>
      toast('Click through this text', {
        duration: 0,
        action: { id: 'ok', label: 'OK', onClick: () => log('toast button') },
      }),
    );
  },
});
