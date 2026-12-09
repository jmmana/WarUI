import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F05',
  '`prefers-reduced-motion` instant transitions & zero motion',
  'Detects `@media (prefers-reduced-motion: reduce)` automatically (`respectReducedMotion="true"`, default) and honors `animated="false"`, setting any size/snap/collapse transition duration to `0ms`.',
  {
    attributes: [['animated', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Motion full', async () => {
        s.motion = 'full';
        await s.updateComplete;
        log(
          'transition: ' +
            getComputedStyle(s.shadowRoot!.querySelector('.box')!)
              .transitionDuration,
        );
      });
      button('Motion reduce', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        log(
          'transition: ' +
            getComputedStyle(s.shadowRoot!.querySelector('.box')!)
              .transitionDuration,
        );
      });
    },
    code: "button('Motion full', async () => { s.motion = 'full'; await s.updateComplete; log('transition: ' + getComputedStyle(s.shadowRoot!.querySelector('.box')!).transitionDuration); });\nbutton('Motion reduce', async () => { s.motion = 'reduce'; await s.updateComplete; log('transition: ' + getComputedStyle(s.shadowRoot!.querySelector('.box')!).transitionDuration); });",
  },
);
