import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F12',
  'Token export and strict style policies',
  'exportTokens lists the tokens; nonce marks the injected style for strict policies.',
  {
    setup: async ({ s, log, button }) => {
      const { WarRangeSlider } = await import('@warlockcode/warui');
      button('exportTokens()', () =>
        log(
          WarRangeSlider.exportTokens('light')
            .split('\n')
            .filter((l) => l.includes('range-slider'))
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
    code: "const { WarRangeSlider } = await import('@warlockcode/warui');\nbutton('exportTokens()', () => log(WarRangeSlider.exportTokens('light').split('\\n').filter((l) => l.includes('range-slider')).join('\\n')));\nbutton('Set nonce', () => { s.nonce = 'demo123'; void s.updateComplete.then(() => log(`style nonce: ${s.shadowRoot!.querySelector('style[nonce]')?.getAttribute('nonce')}`)); });",
  },
);
