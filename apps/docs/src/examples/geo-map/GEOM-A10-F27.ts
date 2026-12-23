import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
  selectControl,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

/** The middle of the outer ring of a region. */
function getMiddle(index: number): [number, number] {
  const feature = regions.features[index % regions.features.length]!;
  const geometry = feature.geometry as { coordinates: number[][][] };
  const ring = geometry.coordinates[0]!;
  const mean = (at: number) =>
    ring.reduce((sum, point) => sum + point[at]!, 0) / ring.length;
  return [mean(0), mean(1)];
}

const example: Example = {
  featureId: 'GEOM-A10-F27',
  title: 'Camera sequences',
  description:
    'A tour of five places that can be paused, skipped and taken over. It never starts by itself; with reduced motion the steps are jumps.',
  expectedBehavior:
    'Play runs the steps in order with their captions; dragging the map applies the chosen policy.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [
    selectControl('interrupt', 'On user interrupt', [
      'pause',
      'stop',
      'ignore',
    ]),
    {
      name: 'pause',
      label: 'Pause per step (ms)',
      type: 'number',
      default: 1000,
    },
    { name: 'loop', label: 'Loop', type: 'checkbox', default: false },
  ],
  sources: geoMapSources(
    '',
    "const tour = await map.createCameraSequence(\n    [{ type: 'flyTo', center: [10, 20], zoom: 4, caption: 'First stop' }],\n    { controls: true, onUserInterrupt: 'pause' },\n  );\n  map.addEventListener('war-sequence-end', done);",
  ),
  async render(target, values) {
    const map = await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      heading: 'A tour',
    });
    const wait = Number(values['pause']) || 0;
    const steps = [0, 2, 4, 6, 8].flatMap((index, at) => [
      {
        type: at % 2 ? ('easeTo' as const) : ('flyTo' as const),
        center: getMiddle(index),
        zoom: 3,
        caption: `Stop ${at + 1} of the tour`,
      },
      {
        type: 'pause' as const,
        duration: wait,
        caption: `Stop ${at + 1} of the tour`,
      },
    ]);
    await map.createCameraSequence(steps, {
      controls: true,
      onUserInterrupt: values['interrupt'] as 'pause' | 'stop' | 'ignore',
      loop: values['loop'] === true,
    });
  },
};

export default example;
