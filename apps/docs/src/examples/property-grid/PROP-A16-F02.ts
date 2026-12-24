import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F02',
  title: 'Keyboard shortcuts for undo and redo',
  description:
    'With a row in focus, Ctrl or Cmd+Z undoes, Ctrl or Cmd+Y and Ctrl or Cmd+Shift+Z redo. history.keyboard takes another map, or false. With no step the keys go on to the page.',
  expectedBehavior:
    'Edit a value, focus its row and press the shortcut. With the keyboard off nothing happens; a custom map replaces the default keys.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'keyboard',
      label: 'history.keyboard',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'undo',
      label: 'history.keyboard.undo (empty: default keys)',
      type: 'text',
      default: '',
    },
    {
      name: 'platform',
      label: 'key names shown for',
      type: 'select',
      default: 'Windows',
      options: [
        { value: 'Windows', label: 'Windows' },
        { value: 'Mac', label: 'Mac' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.history = { keyboard: { undo: 'Alt+Backspace', redo: 'Mod+Shift+Z' } };",
  ),
  async render(target, values) {
    const undo = String(values['undo']).trim();
    const keyboard = !values['keyboard']
      ? false
      : undo
        ? { undo, redo: 'Mod+Shift+Z' }
        : true;
    await renderPropertyGrid(target, {
      history: { keyboard },
      value: { text: 'Ok', width: 120 },
    });
    const mod = values['platform'] === 'Mac' ? 'Cmd' : 'Ctrl';
    addPanel(
      target,
      'Keys',
    )(
      keyboard === false
        ? 'The grid takes no history keys.'
        : `Undo: ${undo || `${mod}+Z`}\nRedo: ${undo ? '' : `${mod}+Y or `}${mod}+Shift+Z`,
    );
  },
};

export default example;
