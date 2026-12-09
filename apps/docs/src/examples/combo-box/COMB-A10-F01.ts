import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F01',
  'Design-token theming via CSS custom properties',
  'CSS custom properties restyle the field without touching its internals.',
  [],
  {
    setup: (box) => {
      box.classList.add('demo');
      const style = box.ownerDocument.createElement('style');
      style.textContent =
        '.demo{--war-color-border:var(--war-color-primary);--war-radius-md:999px;--war-control-block-size:2.75rem}';
      queueMicrotask(() => box.before(style));
    },
  },
);
