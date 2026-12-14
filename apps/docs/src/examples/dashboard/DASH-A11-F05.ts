import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F05',
  'Focusable, named move and resize handles',
  'The move grip and the resize handle are buttons with names that include the panel title.',
  {
    attributes: { editable: '' },
    code: "// aria-label: 'Move Revenue', 'Resize Revenue'",
    async setup({ s, log }) {
      await s.updateComplete;
      for (const el of s.shadowRoot!.querySelectorAll(
        '.tile:first-of-type .grip, .tile:first-of-type .handle',
      ))
        log(el.getAttribute('aria-label'));
    },
  },
);
