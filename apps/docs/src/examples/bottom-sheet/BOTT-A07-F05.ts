import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F05',
  title: 'Escape key dismissal & dismissible="false" guard',
  expected:
    'Escape closes only the top sheet; when blocked it reports an attempt, and an inner popup consumes it first.',
  controls: [
    {
      type: 'checkbox',
      name: 'closeOnEscape',
      label: 'Escape closes',
      default: true,
    },
  ],
  body: (k) => {
    const popup = k.el('input', {
      'aria-label': 'Field that consumes Escape',
      value: 'press Escape here',
    });
    popup.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && popup.value) {
        event.preventDefault();
        popup.value = '';
        k.log('inner field used Escape');
      }
    });
    return [popup];
  },
});
