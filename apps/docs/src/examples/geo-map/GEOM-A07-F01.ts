import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

const example: Example = {
  featureId: 'GEOM-A07-F01',
  title: 'Choropleth from a numeric field',
  description:
    'Each region is coloured by its value, joined by key; the region without a record shows the no-data colour.',
  expectedBehavior:
    'Hovering or focusing a region shows its name and value; the legend gives the ends of the scale.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(),
  async render(target) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      heading: 'Sales by region',
      unit: 'k',
    });
  },
};

export default example;
