import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

const example: Example = {
  featureId: 'GEOM-A07-F21',
  title: 'Categorical colours',
  description:
    'One colour per category from the theme palette, with a legend toggle each.',
  expectedBehavior:
    'Regions of one category share a colour; turning a category off mutes it.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(' scale="categorical" value-field="sector"'),
  async render(target) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      valueField: 'sector',
      scale: 'categorical',
    });
  },
};

export default example;
