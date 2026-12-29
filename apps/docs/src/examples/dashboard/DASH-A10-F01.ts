import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F01',
  'Single tab stop with roving focus',
  'Tab enters the dashboard once and leaves it once; the last panel is remembered.',
  {
    code: '{ rovingFocus: true }',
    setup({ keys, s, log, toggle, select, button }) {
      toggle('Roving focus', true, (value) =>
        keys.setOptions({ rovingFocus: value }),
      );
      select(
        'Initial panel',
        ['revenue', 'traffic', 'users'],
        'revenue',
        (value) => keys.setOptions({ initialFocusPanelId: value as never }),
      );
      button('Show tabindex', () =>
        log(
          [...(s.shadowRoot?.querySelectorAll<HTMLElement>('.tile') ?? [])]
            .map((t) => `${t.dataset['id']}:${t.tabIndex}`)
            .join(' '),
        ),
      );
    },
  },
);
