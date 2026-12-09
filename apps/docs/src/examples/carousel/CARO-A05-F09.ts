import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F09',
  'Minimum 44x44px touch targets and safe pagination dot spacing',
  'touch-targets="large" makes every arrow and dot at least 44 by 44 pixels.',
  {
    attributes: [['touch-targets', 'large']],
    setup: ({ s, log, button }) => {
      button('Measure', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.arrow, .dot')]
            .slice(0, 4)
            .map((node) => {
              const box = node.getBoundingClientRect();
              return `${Math.round(box.width)}x${Math.round(box.height)}`;
            })
            .join(', '),
        ),
      );
      button('Large targets', () => {
        s.touchTargets = 'large';
        log('touchTargets large');
      });
    },
    code: "button('Measure', () => log([...s.shadowRoot!.querySelectorAll('.arrow, .dot')].slice(0, 4).map((node) => { const box = node.getBoundingClientRect(); return `${Math.round(box.width)}x${Math.round(box.height)}`; }).join(', ')));\nbutton('Large targets', () => { s.touchTargets = 'large'; log('touchTargets large'); });",
  },
);
