import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();
const TILES = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#dbe7ee"/><path d="M0 0H256V256" fill="none" stroke="#b7ccd8" stroke-width="2"/><text x="12" y="28" font-size="18" fill="#55707f">T</text></svg>',
)}#{z}/{x}/{y}`;

const example: Example = {
  featureId: 'GEOM-A03-F01',
  title: 'Raster tiles from a URL template',
  description:
    'The application gives the tile URL and its credit; this example draws its tiles itself, so nothing is downloaded.',
  expectedBehavior:
    'Tiles follow zoom and pan in Mercator; exports leave them out.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(
    ' tile-url="/tiles/{z}/{x}/{y}.png" attribution="© your tile provider"',
  ),
  async render(target) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      tileUrl: TILES,
      attribution: 'Tiles drawn by this example',
    });
  },
};

export default example;
