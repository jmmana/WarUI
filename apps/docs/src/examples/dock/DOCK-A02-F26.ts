import { addSelect, addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const PRESETS: Record<string, () => DockNode> = {
  IDE: () =>
    split(
      'root',
      'horizontal',
      [0.2, 0.8],
      [
        { ...pane('files', 'Files'), collapsible: true, minSize: 120 },
        split(
          'work',
          'vertical',
          [0.7, 0.3],
          [pane('editor', 'Editor'), pane('terminal', 'Terminal')],
        ),
      ],
    ),
  dashboard: () => ({
    ...split(
      'root',
      'horizontal',
      [0.5, 0.5],
      [pane('sales', 'Sales'), pane('traffic', 'Traffic')],
    ),
    snapPoints: ['50%'],
  }),
  'mail client': () =>
    split(
      'root',
      'horizontal',
      [0.2, 0.3, 0.5],
      [
        { ...pane('folders', 'Folders'), size: '160px' },
        pane('list', 'Messages'),
        pane('message', 'Message'),
      ],
    ),
};

export default dockResizeExample(
  'DOCK-A02-F26',
  'Declarative split layout from JSON with validation',
  'Edit the JSON: a valid layout shows at once, faults are listed with their path and the last good layout stays. Resizing writes back.',
  () => PRESETS['IDE']!(),
  {
    setup: ({ s, stage, el, button }) => {
      const editor = el('textarea', '', {
        'aria-label': 'Layout JSON',
        rows: '12',
        spellcheck: 'false',
      }) as HTMLTextAreaElement;
      const errors = el('ul', '', { role: 'alert' });
      let isStrict = false;
      const write = () => {
        editor.value = JSON.stringify(s.getLayout(), null, 2);
      };
      const list = (lines: string[]) =>
        errors.replaceChildren(...lines.map((line) => el('li', line)));
      const apply = async () => {
        let config: { root: DockNode };
        try {
          config = JSON.parse(editor.value) as { root: DockNode };
        } catch (error) {
          return list([`invalid-json: ${(error as Error).message}`]);
        }
        const found = await s.validateLayout(config, { strict: isStrict });
        list(found.map((i) => `${i.path} ${i.code}: ${i.message}`));
        if (found.every((i) => i.severity !== 'error'))
          showLayout(s, config.root);
      };
      editor.addEventListener('input', () => void apply());
      const panel = { stage, el };
      addSelect(panel, 'Preset', Object.keys(PRESETS), async (name) => {
        showLayout(s, PRESETS[name]!());
        list([]);
        await s.updateComplete;
        write();
      });
      addToggle(panel, 'Strict validation', false, (isOn) => {
        isStrict = isOn;
        void apply();
      });
      button('Copy config', () =>
        stage.ownerDocument.defaultView?.navigator.clipboard?.writeText(
          editor.value,
        ),
      );
      stage.append(editor, errors);
      s.addEventListener('war-resize-end', write);
      void s.updateComplete.then(write);
    },
    code: "const faults = await s.validateLayout(json, { strict: false });\nif (!faults.some((f) => f.severity === 'error')) s.layout = json;\ns.addEventListener('war-layout-error', ({ detail }) => show(detail.errors));",
  },
);
