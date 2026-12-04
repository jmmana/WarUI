import { collapseExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseExample(
  'COLL-A06-F11',
  'Scoped theming and inheritance',
  'Choose the theme of the outer and inner regions. The panel follows its nearest data-theme region.',
  choice('outer', 'Outer region', 'dark', ['light', 'dark', 'high-contrast']),
  { open: '' },
  (panel, value, target) => {
    const doc = target.ownerDocument;
    const outer = doc.createElement('section');
    outer.dataset.theme = String(value);
    const inner = doc.createElement('div');
    inner.dataset.theme = value === 'light' ? 'dark' : 'light';
    const note = doc.createElement('output');
    // Move the panel into the nested region; the nearest data-theme wins.
    inner.append(panel);
    outer.append(inner);
    target.append(outer);
    queueMicrotask(() => {
      note.textContent = `Resolved theme: ${panel.scopedTheme ?? 'inherited'}`;
    });
    outer.append(note);
  },
);
