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
  featureId: 'GEOM-A02-F02',
  title: 'Runtime projection switching',
  description: 'Equal-area for fair choropleths, Mercator and equirectangular.',
  expectedBehavior: 'The regions are fitted again when the projection changes.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [
    selectControl('projection', 'Projection', [
      'equal-area',
      'mercator',
      'equirectangular',
    ]),
  ],
  sources: geoMapSources(' projection="equal-area"'),
  async render(target, values) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      projection: values.projection as
        'equal-area' | 'mercator' | 'equirectangular',
    });
  },
};

export default example;
