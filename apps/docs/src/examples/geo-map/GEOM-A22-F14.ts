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
  featureId: 'GEOM-A22-F14',
  title: 'Data table and file export',
  description:
    'A sortable table is the text alternative of the map; CSV, SVG and PNG come from methods.',
  expectedBehavior:
    'Column headers sort the rows; exports carry the legend and no remote content.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(
    ' table="visible"',
    'map.regions = regions;\n  map.data = data;\n  await map.download("svg");',
  ),
  async render(target) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      points: inventPoints(6),
      heading: 'Sales and depots',
      table: 'visible',
    });
  },
};

export default example;
