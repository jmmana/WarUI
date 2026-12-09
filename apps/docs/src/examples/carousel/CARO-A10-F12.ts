import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F12',
  'Global WarUIConfig defaults provider (arrows, pagination, autoplay, locale, i18n)',
  'WarUIConfig sets the language for every carousel without a locale of its own. It does not set arrows, pagination or autoplay.',
  {
    setup: async ({ s, log, button }) => {
      const { WarUIConfig } = await import('@warlockcode/warui');
      const report = async () => {
        await new Promise((done) => setTimeout(done, 200));
        log(s.shadowRoot!.querySelector('.arrow')!.getAttribute('aria-label'));
      };
      button('Global Spanish', () => {
        WarUIConfig.set({ locale: 'es' });
        void report();
      });
      button('Global English', () => {
        WarUIConfig.set({ locale: 'en' });
        void report();
      });
    },
    code: "const { WarUIConfig } = await import('@warlockcode/warui');\nconst report = async () => { await new Promise((done) => setTimeout(done, 200)); log(s.shadowRoot!.querySelector('.arrow')!.getAttribute('aria-label')); };\nbutton('Global Spanish', () => { WarUIConfig.set({ locale: 'es' }); void report(); });\nbutton('Global English', () => { WarUIConfig.set({ locale: 'en' }); void report(); });",
  },
);
