import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F12',
  'Token export and strict style policies',
  'exportTokens lists the tokens; nonce marks the injected style.',
  {
    setup: async ({ s, log, button }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      button('exportTokens()', () =>
        log(
          WarListBox.exportTokens('light')
            .split('\n')
            .filter((l) => l.includes('list-box'))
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
    code: "const { WarListBox } = await import('@warlockcode/warui');\nbutton('exportTokens()', () => log(WarListBox.exportTokens('light').split('\\n').filter((l) => l.includes('list-box')).join('\\n')));\nbutton('Set nonce', () => { s.nonce = 'demo123'; void s.updateComplete.then(() => log(`style nonce: ${s.shadowRoot!.querySelector('style[nonce]')?.getAttribute('nonce')}`)); });",
  },
);
