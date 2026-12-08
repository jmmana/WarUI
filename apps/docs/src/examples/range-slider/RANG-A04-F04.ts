import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F04',
  'Track and bar styling',
  'Custom properties restyle the track and the filled bar.',
  {
    setup: ({ s, button }) => {
      button('Thick rail', () =>
        s.style.setProperty('--war-range-slider-track-size', '0.9rem'),
      );
      button('Square ends', () =>
        s.style.setProperty('--war-range-slider-radius', '0'),
      );
      button('Green bar', () =>
        s.style.setProperty(
          '--war-range-slider-fill-color',
          'var(--war-color-success, seagreen)',
        ),
      );
    },
    code: "button('Thick rail', () => s.style.setProperty('--war-range-slider-track-size', '0.9rem'));\nbutton('Square ends', () => s.style.setProperty('--war-range-slider-radius', '0'));\nbutton('Green bar', () => s.style.setProperty('--war-range-slider-fill-color', 'var(--war-color-success, seagreen)'));",
  },
);
