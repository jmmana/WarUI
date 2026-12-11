import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F21',
  title: 'Animated zoom with reduced motion',
  description:
    'zoom.animation tunes the zoom motion; reduced motion is respected.',
  expectedBehavior:
    'Zooming animates over 250 ms and is instant when the OS asks for reduced motion.',
  code: "  zoom: { animation: { duration: 250, easing: 'ease-out', respectReducedMotion: true } }",
  props: {
    data: days,
    zoom: {
      enabled: true,
      buttons: true,
      visibleCategories: 10,
      animation: {
        duration: 250,
        easing: 'ease-out',
        respectReducedMotion: true,
      },
    },
  },
});
