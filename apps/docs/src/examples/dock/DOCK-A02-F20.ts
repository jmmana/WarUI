import { addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const KEY = 'war-dock-sizes-example';

const layout = (isChanged = false): DockNode =>
  split(
    'root',
    'horizontal',
    [0.3, 0.7],
    [
      { ...pane('files', 'Files'), collapsible: true },
      split(
        'side',
        'vertical',
        [0.6, 0.4],
        [
          pane('editor', 'Editor'),
          isChanged ? pane('tests', 'Tests') : pane('terminal', 'Terminal'),
        ],
      ),
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F20',
  'Persist and restore split sizes',
  'Save the sizes, reload or change them, and restore. Panes are matched by id; storage belongs to the app.',
  () => layout(),
  {
    setup: ({ s, stage, el, button, log }) => {
      const preview = el('pre', '', { 'aria-label': 'Saved state' });
      let isAuto = false;
      let isStrict = false;
      const store = () => stage.ownerDocument.defaultView?.localStorage;
      const save = async () => {
        const state = JSON.stringify(await s.saveSizes());
        store()?.setItem(KEY, state);
        preview.textContent = state;
      };
      button('Save to localStorage', save);
      button('Restore', async () => {
        const state = store()?.getItem(KEY);
        if (!state) return log('nothing saved');
        return s
          .restoreSizes(state, { strict: isStrict })
          .catch((error: Error) => log(error.message));
      });
      button('Clear', () => {
        store()?.removeItem(KEY);
        preview.textContent = '';
      });
      let isChanged = false;
      button('Simulate structure change', () => {
        isChanged = !isChanged;
        showLayout(s, layout(isChanged));
      });
      const panel = { stage, el };
      addToggle(panel, 'Auto-save on resize end', false, (isOn) => {
        isAuto = isOn;
      });
      addToggle(panel, 'Strict restore', false, (isOn) => {
        isStrict = isOn;
      });
      s.addEventListener('war-resize-end', () => {
        if (isAuto) void save();
      });
      stage.append(preview);
    },
    code: "s.addEventListener('war-resize-end', async () => {\n  localStorage.setItem(key, JSON.stringify(await s.saveSizes()));\n});\nawait s.restoreSizes(localStorage.getItem(key), { strict: false });",
  },
);
