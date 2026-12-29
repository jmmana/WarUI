import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F10',
  'Screen reader announcements',
  'Every grab, step, drop, cancel and refusal is said once, from templates.',
  {
    code: "{ verbosity: 'full' }",
    isEditing: true,
    setup({ keys, s, log, select, button }) {
      s.addEventListener('war-announce', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      select('Verbosity', ['full', 'terse'], 'full', (value) =>
        keys.setOptions({ verbosity: value as never }),
      );
      select('Politeness', ['polite', 'assertive'], 'polite', (value) =>
        keys.setOptions({ liveRegionPoliteness: value as never }),
      );
      select('Locale', ['en', 'es'], 'en', (value) => (s.locale = value));
      select('Drop template', ['built-in', 'custom'], 'built-in', (value) =>
        keys.setOptions({
          messages:
            value === 'custom'
              ? { dashKbDrop: '{title} at {x}, {y} of {cols} by {rows}' }
              : {},
        }),
      );
      button('announce()', () => keys.emitAnnouncement('Report ready'));
    },
  },
);
