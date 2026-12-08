import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F02',
  'Translatable strings',
  'All strings can be replaced per element or per language.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '0,100'],
      ['open-start', true],
      ['open-end', true],
      ['reset-button', true],
    ],
    setup: async ({ s, button }) => {
      button('Override on this element', () => {
        s.messages = {
          rangeSliderAll: 'Everything',
          rangeSliderReset: 'Start over',
        };
      });
      const { WarRangeSlider } = await import('@warlockcode/warui');
      button('Spanish catalog', () => {
        s.messages = null;
        s.locale = 'es';
      });
      button('setMessages for French', () => {
        WarRangeSlider.setMessages('fr', {
          rangeSliderAll: 'Toutes les valeurs',
          rangeSliderReset: 'Réinitialiser',
        });
        s.locale = 'fr';
      });
    },
    code: "button('Override on this element', () => { s.messages = { rangeSliderAll: 'Everything', rangeSliderReset: 'Start over' }; });\nconst { WarRangeSlider } = await import('@warlockcode/warui');\nbutton('Spanish catalog', () => { s.messages = null; s.locale = 'es'; });\nbutton('setMessages for French', () => { WarRangeSlider.setMessages('fr', { rangeSliderAll: 'Toutes les valeurs', rangeSliderReset: 'Réinitialiser' }); s.locale = 'fr'; });",
  },
);
