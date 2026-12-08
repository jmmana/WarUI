import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F02',
  title:
    'Built-in localized ARIA labels for drag handle, close button & detent announcements (i18n)',
  expected:
    'Close, handle and announcements are translated; partial overrides replace only one string.',
  props: { snapPoints: 'half:50%,full:85%' },
  controls: [
    {
      type: 'select',
      name: 'locale',
      label: 'Locale',
      default: 'es',
      options: ['en', 'es'].map((v) => ({ value: v, label: v })),
    },
  ],
  inside: [
    [
      'Override close label',
      (s) => {
        s.i18nOverrides = { bottomSheetClose: 'Fermer' };
      },
    ],
    [
      'Report labels',
      (s, k) =>
        k.log(
          ['close-button', 'handle']
            .map((p) =>
              s.shadowRoot
                ?.querySelector(`[part=${p}]`)
                ?.getAttribute('aria-label'),
            )
            .join(' / '),
        ),
    ],
  ],
});
