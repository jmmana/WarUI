import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F01',
  'Design tokens',
  'Component custom properties restyle the slider live.',
  {
    setup: ({ s, button }) => {
      button('Big thumbs', () =>
        s.style.setProperty('--war-range-slider-thumb-size', '1.8rem'),
      );
      button('Wide', () =>
        s.style.setProperty('--war-range-slider-width', '28rem'),
      );
      button('Warning thumbs', () =>
        s.style.setProperty(
          '--war-range-slider-thumb-border',
          'var(--war-color-warning, orange)',
        ),
      );
    },
    code: "button('Big thumbs', () => s.style.setProperty('--war-range-slider-thumb-size', '1.8rem'));\nbutton('Wide', () => s.style.setProperty('--war-range-slider-width', '28rem'));\nbutton('Warning thumbs', () => s.style.setProperty('--war-range-slider-thumb-border', 'var(--war-color-warning, orange)'));",
  },
);
