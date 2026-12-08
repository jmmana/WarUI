import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F05',
  title:
    'Runtime lang and dir mutation reactivity preserving open & detent state',
  expected:
    'Change lang and dir at runtime: labels update while the detent and scroll position stay.',
  props: { snapPoints: 'half:55%,full:85%' },
  body: (k) => k.rows(25),
  inside: [
    [
      'Switch language',
      (s, k) => {
        const es = k.stage.lang !== 'es';
        k.stage.lang = es ? 'es' : 'en';
        k.stage.dir = es ? 'rtl' : 'ltr';
        void s.updateComplete.then(() =>
          k.log(
            `${s.snapPoint} ${s.shadowRoot?.querySelector('[part=close-button]')?.getAttribute('aria-label')}`,
          ),
        );
      },
    ],
  ],
});
