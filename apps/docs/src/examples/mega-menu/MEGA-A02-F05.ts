import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F05',
  'Open animations and transitions',
  'Animates panels with fade, slide or scale, with duration and easing, a shared transition when moving between items and none for reduced motion. Content does not shift.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const a of ['none', 'fade', 'slide'] as const)
        button(a, async () => {
          s.closeAll();
          s.animation = a;
          s.open('products');
          await s.updateComplete;
          log(
            `${a}: animation-name ${getComputedStyle(s.shadowRoot!.querySelector('.panel')!).animationName}`,
          );
        });
      button('Reduced motion', async () => {
        s.motion = 'reduce';
        s.closeAll();
        s.open('products');
        await s.updateComplete;
        log(
          'animation-name ' +
            getComputedStyle(s.shadowRoot!.querySelector('.panel')!)
              .animationName,
        );
      });
    },
    code: "for (const a of ['none', 'fade', 'slide'] as const) button(a, async () => { s.closeAll(); s.animation = a; s.open('products'); await s.updateComplete; log(`${a}: animation-name ${getComputedStyle(s.shadowRoot!.querySelector('.panel')!).animationName}`); });\nbutton('Reduced motion', async () => { s.motion = 'reduce'; s.closeAll(); s.open('products'); await s.updateComplete; log('animation-name ' + getComputedStyle(s.shadowRoot!.querySelector('.panel')!).animationName); });",
  },
);
