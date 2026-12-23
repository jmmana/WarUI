import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventPoints,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

const example: Example = {
  featureId: 'GEOM-A07-F13',
  title: 'Proportional bubbles over a choropleth',
  description:
    'Region colour and bubble area show two figures at once, without clustering.',
  expectedBehavior:
    'Bubble area follows the value and keeps its size while zooming.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(
    ' no-cluster',
    'map.regions = regions;\n  map.data = data;\n  map.points = depots;',
  ),
  async render(target) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      points: inventPoints(10),
      noCluster: true,
    });
  },
};

export default example;
