import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventPoints,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

const example: Example = {
  featureId: 'GEOM-A04-F09',
  title: 'Flow lines between places',
  description:
    'Curved lines between points or regions, thicker for larger values, ending in a dot.',
  expectedBehavior: 'Every flow is also a row of the data table.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(
    '',
    'map.regions = regions;\n  map.points = depots;\n  map.flows = [{ from: "depot-1", to: "depot-2", value: 80 }];',
  ),
  async render(target) {
    await renderGeoMapExample(target, {
      regions,
      points: inventPoints(5),
      noCluster: true,
      flows: [
        { from: 'depot-1', to: 'depot-2', value: 80 },
        { from: 'depot-1', to: 'depot-3', value: 35 },
        { from: 'depot-1', to: 'moss', value: 15 },
      ],
    });
  },
};

export default example;
