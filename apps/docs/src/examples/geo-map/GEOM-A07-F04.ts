import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
  selectControl,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

const example: Example = {
  featureId: 'GEOM-A07-F04',
  title: 'Quantile and equal interval classes',
  description:
    'A stepped scale with a chosen number of classes, by equal interval or quantile.',
  expectedBehavior:
    'The legend lists each class; pressing one mutes its regions.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [
    selectControl('method', 'Method', ['quantile', 'equal']),
    {
      type: 'number',
      name: 'steps',
      label: 'Classes',
      default: 4,
      min: 2,
      max: 7,
    },
  ],
  sources: geoMapSources(' scale="stepped" class-method="quantile" steps="4"'),
  async render(target, values) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      scale: 'stepped',
      classMethod: values.method as 'equal' | 'quantile',
      steps: Number(values.steps),
    });
  },
};

export default example;
