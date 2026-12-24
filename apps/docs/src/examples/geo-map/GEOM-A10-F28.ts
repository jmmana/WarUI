import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();
const PARTS = ['zoom', 'bearing', 'pitch', 'place'] as const;

const example: Example = {
  featureId: 'GEOM-A10-F28',
  title: 'Accessible view announcements',
  description:
    'Once a move settles, one polite message says where the view is; the line under the map mirrors it. The map is flat and north up.',
  expectedBehavior:
    'Press the arrows or plus on the map: one message follows the pause. Moves from code are quiet unless asked.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'Announcements',
      type: 'checkbox',
      default: true,
    },
    ...PARTS.map((name) => ({
      name,
      label: `Include ${name}`,
      type: 'checkbox' as const,
      default: name === 'zoom' || name === 'place',
    })),
    { name: 'debounce', label: 'Debounce (ms)', type: 'number', default: 800 },
    {
      name: 'api',
      label: 'Announce API moves',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: geoMapSources(
    '',
    'map.a11y = { announcements: { describe: (camera) => lookUp(camera.center), debounceMs: 800 } };',
  ),
  async render(target, values) {
    const map = await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      heading: 'Where am I?',
    });
    const mirror = target.ownerDocument.createElement('p');
    map.a11y = {
      announcements: {
        enabled: values['enabled'] === true,
        include: PARTS.filter((name) => values[name] === true),
        debounceMs: Number(values['debounce']) || 0,
        apiMoves: values['api'] === true,
        // A stand-in gazetteer: the nearest region names the place.
        describe: (camera) =>
          camera.region ? `${camera.region.name} district` : '',
      },
    };
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Zoom in from code';
    button.addEventListener('click', () => map.zoomIn());
    target.append(button, mirror);
    const copy = () => {
      mirror.textContent =
        map.shadowRoot?.querySelector('[role="status"]')?.textContent?.trim() ??
        '';
      if (mirror.isConnected) requestAnimationFrame(copy);
    };
    copy();
  },
};

export default example;
