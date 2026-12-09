import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F06',
  'High-contrast :focus-visible outlines meeting WCAG 2.2 Focus Appearance',
  'Every control and the track show a solid 3px focus outline whose colour a token sets.',
  {
    setup: ({ s, log, button }) => {
      button('Focus the next arrow', () => {
        const arrow =
          s.shadowRoot!.querySelector<HTMLElement>('[data-dir=next]')!;
        arrow.focus({ focusVisible: true } as FocusOptions);
        const style = getComputedStyle(arrow);
        log(`outline ${style.outlineWidth} ${style.outlineStyle}`);
      });
      button('Orange ring', () =>
        s.style.setProperty('--war-carousel-focus-ring', 'orange'),
      );
    },
    code: "button('Focus the next arrow', () => { const arrow = s.shadowRoot!.querySelector<HTMLElement>('[data-dir=next]')!; arrow.focus({ focusVisible: true } as FocusOptions); const style = getComputedStyle(arrow); log(`outline ${style.outlineWidth} ${style.outlineStyle}`); });\nbutton('Orange ring', () => s.style.setProperty('--war-carousel-focus-ring', 'orange'));",
  },
);
