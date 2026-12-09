import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F15',
  title: 'Motion and transition customisation',
  description:
    '--war-button-transition-duration, --war-button-transition-easing and --war-button-press-scale control motion.',
  expectedBehavior: 'The slow button eases over 600ms and shrinks on press.',
  markup: `<war-button style="--war-button-transition-duration: 600ms; --war-button-transition-easing: ease-out; --war-button-press-scale: 0.92">Slow</war-button><war-button>Default</war-button>`,
});
