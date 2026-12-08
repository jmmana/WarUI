import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F12',
  'Token export and strict style policies',
  'exportTokens lists the tokens; nonce marks the injected style.',
  {
    setup: async ({ s, log, button }) => {
      const { WarLightbox } = await import('@warlockcode/warui');
      button('exportTokens()', () =>
        log(
          WarLightbox.exportTokens('light')
            .split('\n')
            .filter((l) => l.includes('lightbox'))
            .join('\n'),
        ),
      );
      button('Set nonce', () => {
        s.nonce = 'demo123';
        void s.updateComplete.then(() =>
          log(
            `style nonce: ${s.shadowRoot!.querySelector('style[nonce]')?.getAttribute('nonce')}`,
          ),
        );
      });
    },
    code: "const { WarLightbox } = await import('@warlockcode/warui');\nbutton('exportTokens()', () => log(WarLightbox.exportTokens('light').split('\\n').filter((l) => l.includes('lightbox')).join('\\n')));\nbutton('Set nonce', () => { s.nonce = 'demo123'; void s.updateComplete.then(() => log(`style nonce: ${s.shadowRoot!.querySelector('style[nonce]')?.getAttribute('nonce')}`)); });",
  },
);
