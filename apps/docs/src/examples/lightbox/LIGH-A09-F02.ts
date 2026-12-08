import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F02',
  'Translatable strings',
  'All strings can be replaced per element or language.',
  {
    setup: async ({ s, button }) => {
      const { WarLightbox } = await import('@warlockcode/warui');
      button('Spanish', () => {
        s.locale = 'es';
        s.open();
      });
      button('Override one', () => {
        s.messages = { lightboxClose: 'Done' };
        s.open();
      });
      button('setMessages for French', () => {
        s.messages = null;
        WarLightbox.setMessages('fr', {
          lightboxClose: 'Fermer',
          lightboxNext: 'Suivant',
          lightboxCounter: '{index} sur {count}',
        });
        s.locale = 'fr';
        s.open();
      });
    },
    code: "const { WarLightbox } = await import('@warlockcode/warui');\nbutton('Spanish', () => { s.locale = 'es'; s.open(); });\nbutton('Override one', () => { s.messages = { lightboxClose: 'Done' }; s.open(); });\nbutton('setMessages for French', () => { s.messages = null; WarLightbox.setMessages('fr', { lightboxClose: 'Fermer', lightboxNext: 'Suivant', lightboxCounter: '{index} sur {count}' }); s.locale = 'fr'; s.open(); });",
  },
);
