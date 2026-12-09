import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F10',
  title: 'Generous 44px x 44px touch targets on drag handle & close button',
  expected:
    'The grip and close button are at least 44 pixels tall and do not cover the controls below.',
  props: { snapPoints: 'half:55%,full:90%' },
  body: (k) => [
    k.button('Control right below the header', () => k.log('clicked')),
  ],
  inside: [
    [
      'Measure targets',
      (s, k) => {
        for (const part of ['handle', 'close-button']) {
          const r = s
            .shadowRoot!.querySelector(`[part=${part}]`)!
            .getBoundingClientRect();
          k.log(`${part} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      },
    ],
  ],
});
