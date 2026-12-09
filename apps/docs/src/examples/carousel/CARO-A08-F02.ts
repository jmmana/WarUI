import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F02',
  'Automatic light & dark theme synchronization with adaptive photo-overlay controls',
  'The carousel follows light, dark and high contrast, and scrim arrows stay readable over photos.',
  {
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          `resolved theme ${s.resolvedTheme}, arrow background ${getComputedStyle(s.shadowRoot!.querySelector('.arrow')!).backgroundColor}`,
        );
      for (const theme of ['light', 'dark', 'high-contrast', 'auto'] as const)
        button(theme, async () => {
          s.theme = theme;
          await s.updateComplete;
          report();
        });
      button('Scrim arrows', async () => {
        s.arrowVariant = 'scrim';
        await s.updateComplete;
        report();
      });
    },
    code: "const report = () => log(`resolved theme ${s.resolvedTheme}, arrow background ${getComputedStyle(s.shadowRoot!.querySelector('.arrow')!).backgroundColor}`);\nfor (const theme of ['light', 'dark', 'high-contrast', 'auto'] as const) button(theme, async () => { s.theme = theme; await s.updateComplete; report(); });\nbutton('Scrim arrows', async () => { s.arrowVariant = 'scrim'; await s.updateComplete; report(); });",
  },
);
