import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const example: Example = {
  featureId: 'GEOM-A04-F19',
  title: 'Regions loaded per level with drill down',
  description:
    'A provider loads the regions of each level; a click goes down and Back returns.',
  expectedBehavior:
    'The loading state shows while the provider works; war-drill can be cancelled.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(
    ' drill',
    'map.regions = ({ path, signal }) => loadRegions(path, signal);',
  ),
  async render(target) {
    await renderGeoMapExample(target, {
      drill: true,
      heading: 'Click a region',
      regions: ({ path }) =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve(
                path.length
                  ? inventRegions(3, 2, path[0]!.length, `${path[0]}-`)
                  : inventRegions(),
              ),
            300,
          ),
        ),
    });
  },
};

export default example;
