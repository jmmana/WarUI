import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F26',
  title: 'Changes from code and from outside',
  description:
    'setValue makes an undo step only with record true, or inside a transaction. refresh() tells what was changed outside, and history.onExternalConflict says what happens to the steps on it.',
  expectedBehavior:
    'Set the width, then update from the server and press Undo: keep takes back your change, invalidate has nothing left, warn asks first.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'record',
      label: 'setValue record',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'policy',
      label: 'history.onExternalConflict',
      type: 'select',
      default: 'warn',
      options: [
        { value: 'keep', label: 'keep' },
        { value: 'invalidate', label: 'invalidate' },
        { value: 'warn', label: 'warn' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.history = { onExternalConflict: 'warn' };\ngrid.addEventListener('war-history-conflict', (event) => {\n  event.preventDefault(); // ask the user, then undo again\n});\nawait grid.setValue('width', 200, { record: true });",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const value = { width: 100, title: 'Draft' };
    let isAccepted = false;
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        updateStrategy: 'mutate',
        history: {
          onExternalConflict: values['policy'] as
            'keep' | 'invalidate' | 'warn',
        },
        value,
      },
      {
        'war-history-conflict': (event) => {
          if (isAccepted) return;
          event.preventDefault();
          dialog.showModal();
        },
      },
    );
    const page = target.ownerDocument;
    const dialog = page.createElement('dialog');
    dialog.setAttribute('role', 'alertdialog');
    dialog.setAttribute('aria-label', 'The server changed this value');
    dialog.innerHTML =
      '<p>The server changed this value. Undo it anyway?</p>' +
      '<form method="dialog"><button value="keep">Keep the server value</button> ' +
      '<button value="undo">Undo anyway</button></form>';
    dialog.addEventListener('close', async () => {
      if (dialog.returnValue !== 'undo') return;
      isAccepted = true;
      await grid.undo();
      isAccepted = false;
    });
    target.append(dialog);
    addButton(target, 'Set width to 200', () =>
      grid.setValue('width', 200, { record: Boolean(values['record']) }),
    );
    addButton(target, 'Simulate server update', () => {
      value.width = 640;
      grid.refresh();
      show('server: width = 640');
    });
    show = addPanel(target, 'Server');
  },
};

export default example;
