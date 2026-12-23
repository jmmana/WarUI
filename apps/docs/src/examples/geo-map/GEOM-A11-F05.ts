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
  featureId: 'GEOM-A11-F05',
  title: 'Selection modes',
  description:
    'Choose none, one or several regions with a click, Enter or Space.',
  expectedBehavior:
    'The line under the map lists the chosen keys; Escape clears them.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [selectControl('mode', 'Mode', ['multiple', 'single', 'none'])],
  sources: geoMapSources(' selection-mode="multiple"'),
  async render(target, values) {
    await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      selectionMode: values.mode as 'single' | 'multiple' | 'none',
    });
  },
};

export default example;
