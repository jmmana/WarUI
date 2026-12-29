import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F02',
  'Read-only rendering in view mode',
  'In view mode no handles are drawn and a keyboard pick up does nothing.',
  {
    // More text than the panel holds: it scrolls in view mode, by touch too.
    items: sampleItems().map((p) =>
      p.id === 'revenue'
        ? { ...p, content: 'A long report line that wraps. '.repeat(40) }
        : p,
    ),
    code: "el.setMode('view'); // grips and handles are hidden",
    async setup({ s, log, button, toggle, watch, press }) {
      watch('drag-start');
      toggle('Edit mode', false, (on) => s.setMode(on ? 'edit' : 'view'));
      button('Try pick up (Space)', () => {
        press('revenue', ' ');
        log(
          'mode ' +
            s.mode +
            ', grabbed: ' +
            s.getEventLog().some((e) => e.type === 'war-drag-start'),
        );
      });
    },
  },
);
