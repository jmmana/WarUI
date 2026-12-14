import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F19',
  title: 'Vertical writing-mode safe layout',
  description: 'Toasts work in vertical writing modes.',
  expectedBehavior:
    'The text flows vertically and the layout uses logical properties; a toast can force horizontal text.',
  controls: [
    choice('mode', 'writingMode', 'vertical-rl', [
      'inherit',
      'horizontal-tb',
      'vertical-rl',
      'vertical-lr',
    ]),
    choice('orientation', 'textOrientation', 'mixed', ['mixed', 'upright']),
  ],
  code: '<war-toaster writing-mode="vertical-rl" text-orientation="mixed"></war-toaster>',
  run({ toast, button, region, values }) {
    region.setAttribute('writing-mode', String(values.mode));
    region.setAttribute('text-orientation', String(values.orientation));
    button('Show Japanese toast', () =>
      toast('保存しました', {
        description: '変更はすべて保存されています。',
        lang: 'ja',
        duration: 0,
      }),
    );
    button('Force horizontal toast', () =>
      toast('Horizontal inside', { writingMode: 'horizontal-tb', duration: 0 }),
    );
  },
});
