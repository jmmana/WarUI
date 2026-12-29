import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';
import { sampleItems } from '../../lib/dashboard-live.js';

export default liveKeyboard(
  'DASH-A10-F23',
  'Programmatic focus',
  'A sidebar focuses panels by id and follows the focus of the dashboard.',
  {
    code: '{}',
    setup({ keys, s, log, toggle, button }) {
      let preventScroll = false;
      let announce = true;
      let isSynced = true;
      toggle('preventScroll', false, (value) => (preventScroll = value));
      toggle('announce', true, (value) => (announce = value));
      toggle('Sync sidebar highlight', true, (value) => (isSynced = value));
      const items = sampleItems().map((item) =>
        button(item.title ?? item.id, () =>
          keys.focusPanel(item.id, { preventScroll, announce }),
        ),
      );
      s.addEventListener('war-focus-change', (event) => {
        const { id, source } = (
          event as CustomEvent<{ id: string; source: string }>
        ).detail;
        sampleItems().forEach((item, i) =>
          items[i]?.setAttribute(
            'aria-current',
            String(isSynced && item.id === id),
          ),
        );
        log(`${id} (${source}) ${keys.getFocusedPanelId()}`);
      });
    },
  },
);
