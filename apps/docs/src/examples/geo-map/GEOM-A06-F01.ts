import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventPoints,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();
/** Three depots at one address: no zoom tells them apart. */
const sharing = [1, 2, 3].map((n) => ({
  id: `dock-${n}`,
  label: `Dock ${n}`,
  lon: 6,
  lat: 3.5,
  value: 20 * n,
}));

const example: Example = {
  featureId: 'GEOM-A06-F01',
  title: 'Point clustering',
  description:
    'Bubbles sized by value; near ones are grouped, and a click on a group zooms into it. At the largest zoom the click lists its points.',
  expectedBehavior: 'Zooming in splits clusters; zooming out joins them again.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [
    {
      type: 'number',
      name: 'radius',
      label: 'Cluster radius',
      default: 40,
      min: 10,
      max: 120,
    },
  ],
  sources: geoMapSources('', 'map.regions = regions;\n  map.points = depots;'),
  async render(target, values) {
    await renderGeoMapExample(target, {
      regions,
      points: [...inventPoints(40), ...sharing],
      clusterRadius: Number(values.radius),
      heading: 'Depots',
    });
  },
};

export default example;
