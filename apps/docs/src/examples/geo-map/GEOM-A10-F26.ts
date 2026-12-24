import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
  selectControl,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

/** A field and its label. */
function createField(document: Document, name: string, value: string) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.value = value;
  input.size = 12;
  label.append(`${name} `, input, ' ');
  return { label, input };
}

const example: Example = {
  featureId: 'GEOM-A10-F26',
  title: 'Custom key bindings',
  description:
    'Choose a preset, add or remove a key and see the legend follow. Keys of the browser are refused. A binding takes a key or a physical code with ctrlKey, metaKey, altKey and shiftKey.',
  expectedBehavior:
    'The preset applies at once; Ctrl+W shows a warning and is not bound.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [
    selectControl('preset', 'Preset', ['default', 'wasd', 'vim']),
    {
      name: 'warnings',
      label: 'Show conflict warnings',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: geoMapSources(
    '',
    "map.interactions = { keyboard: { preset: 'wasd', legend: true } };\n  map.interactions.keyboard.addBinding({ key: 'g', action: 'zoomIn' });\n  map.interactions.keyboard.removeBinding({ action: 'reset' });",
  ),
  async render(target, values) {
    const map = await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      heading: 'Sales by region',
    });
    map.interactions = {
      keyboard: {
        preset: values['preset'] as 'default' | 'wasd' | 'vim',
        legend: true,
      },
    };
    const document = target.ownerDocument;
    const key = createField(document, 'Key', 'g');
    const action = createField(document, 'Action', 'zoomIn');
    const ctrl = createField(document, 'Ctrl', '');
    ctrl.input.type = 'checkbox';
    const warning = document.createElement('p');
    warning.setAttribute('role', 'status');
    map.addEventListener('war-keybinding-conflict', (event) => {
      const { reason, binding } = (
        event as CustomEvent<{ reason: string; binding: { key?: string } }>
      ).detail;
      warning.textContent =
        values['warnings'] === true ? `${reason}: ${binding.key}` : '';
    });
    const press = (text: string, run: () => void) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.addEventListener('click', run);
      return button;
    };
    const read = () => ({
      key: key.input.value,
      ctrlKey: ctrl.input.checked,
      action: action.input.value,
    });
    target.append(
      key.label,
      action.label,
      ctrl.label,
      press('Add binding', () => map.interactions.keyboard.addBinding(read())),
      press('Remove binding', () =>
        map.interactions.keyboard.removeBinding(read()),
      ),
      warning,
    );
  },
};

export default example;
