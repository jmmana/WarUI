import { blazorSampleExample } from '../../lib/blazor-sample-example.js';

export default blazorSampleExample({
  featureId: 'CARO-A10-F07',
  component: 'WarCarousel',
  section: 'Carousel',
  element: 'war-carousel',
  binding: '@bind-ActiveIndex, OnSlideChange and GoToAsync()',
});
