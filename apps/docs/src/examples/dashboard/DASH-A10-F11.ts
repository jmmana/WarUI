import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F11',
  'Enter and leave panel content without traps',
  'Enter or F2 goes into a panel, Escape comes back and Tab always leaves.',
  {
    code: "{ contentFocusMode: 'explicit' }",
    setup({ keys, s, doc, toggle, select, watch }) {
      select(
        'Content focus',
        ['explicit', 'natural-tab'],
        'explicit',
        (value) => keys.setOptions({ contentFocusMode: value as never }),
      );
      toggle('Widget that keeps Escape', false, (value) => {
        const input = s.querySelector('input');
        if (input)
          input.onkeydown = value
            ? (e) => e.key === 'Escape' && e.preventDefault()
            : null;
      });
      const input = doc.createElement('input');
      input.slot = 'slot-revenue';
      input.setAttribute('aria-label', 'Filter');
      const link = doc.createElement('a');
      link.slot = 'slot-orders';
      link.href = '#orders';
      link.textContent = 'Open orders';
      s.append(input, link);
      watch('panel-content-enter', 'panel-content-exit');
    },
  },
);
