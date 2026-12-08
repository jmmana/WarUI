import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F09',
  title:
    'Micro-frontend scoped custom element registration (defineWarBottomSheet)',
  expected:
    'Register the sheet under your own tag; repeating is harmless and a taken tag only warns.',
  setup: (_s, k) =>
    k.stage.prepend(
      k.button('Define acme-bottom-sheet', async () => {
        const { defineWarBottomSheet } = await import('@warlockcode/warui');
        k.log(
          `defined: ${defineWarBottomSheet('acme-bottom-sheet')}, again: ${defineWarBottomSheet('acme-bottom-sheet')}`,
        );
        const scoped =
          k.stage.querySelector('acme-bottom-sheet') ??
          k.el(
            'acme-bottom-sheet',
            { heading: 'Scoped tag', contained: '' },
            'Registered under another tag.',
          );
        k.stage.append(scoped);
        await (
          scoped as HTMLElement & { openSheet(): Promise<unknown> }
        ).openSheet();
      }),
      k.button('Try a taken tag', async () => {
        const { defineWarBottomSheet } = await import('@warlockcode/warui');
        if (!customElements.get('acme-taken'))
          customElements.define('acme-taken', class extends HTMLElement {});
        k.log(`taken tag accepted: ${defineWarBottomSheet('acme-taken')}`);
      }),
    ),
});
