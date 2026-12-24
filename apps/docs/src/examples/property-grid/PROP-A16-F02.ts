import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

/** The default keys, as a reference table. */
function renderKeyTable(target: HTMLElement): void {
  const table = target.ownerDocument.createElement('table');
  table.createCaption().textContent = 'Keyboard shortcuts';
  const rows = [
    ['Action', 'Windows and Linux', 'Mac'],
    ['Undo', 'Ctrl+Z', 'Cmd+Z'],
    ['Redo', 'Ctrl+Y, Ctrl+Shift+Z', 'Cmd+Y, Cmd+Shift+Z'],
    ['Drop what is being typed', 'Escape', 'Escape'],
  ];
  for (const [i, cells] of rows.entries()) {
    const row = table.insertRow();
    for (const [j, text] of cells.entries()) {
      const cell = target.ownerDocument.createElement(i && j ? 'td' : 'th');
      cell.textContent = text;
      cell.style.textAlign = 'start';
      cell.style.paddingInlineEnd = '0.75rem';
      row.append(cell);
    }
  }
  target.append(table);
}

const example: Example = {
  featureId: 'PROP-A16-F02',
  title: 'Keyboard shortcuts for undo and redo',
  description:
    'With the focus in the grid (a row, the toolbar or the history panel), Ctrl or Cmd+Z undoes, Ctrl or Cmd+Y and Ctrl or Cmd+Shift+Z redo. history.keyboard takes another map, or false. With no step the keys go on to the page.',
  expectedBehavior:
    'Edit a value and press the shortcut, with the focus on its row, a toolbar button or the history panel. With the keyboard off nothing happens; a custom map replaces the default keys.',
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
      toolbar: true,
      history: { keyboard, showPanel: true },
      value: { text: 'Ok', width: 120 },
    });
    renderKeyTable(target);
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
