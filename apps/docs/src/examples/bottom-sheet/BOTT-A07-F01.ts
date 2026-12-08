import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F01',
  title:
    'WAI-ARIA dialog semantics (role="dialog", aria-modal, aria-labelledby, aria-describedby)',
  expected:
    'The dialog exposes role, aria-modal, and its name and description; the page behind is inert.',
  page: true,
  props: { description: 'Choose a delivery slot.' },
  controls: [
    { type: 'checkbox', name: 'modal', label: 'Modal', default: true },
  ],
  inside: [
    [
      'Report ARIA',
      (s, k) => {
        const d = s.shadowRoot!.querySelector('dialog')!;
        k.log(
          ['role', 'aria-modal', 'aria-labelledby', 'aria-describedby']
            .map((n) => `${n}=${d.getAttribute(n)}`)
            .join(' '),
        );
      },
    ],
  ],
});
