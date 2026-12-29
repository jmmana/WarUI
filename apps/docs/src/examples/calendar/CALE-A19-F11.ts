import { createTextField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { action, choice, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F11',
  title: 'Slots',
  description: 'eventContent, dayCellHeader, toolbarStart, toolbarEnd and emptyState take your content.',
  expected: 'Content swaps live inside the same part, which keeps its accessible name.',
  source: 'const calendar = new WarCalendar(host, {\n  slots: { eventContent: ({ event, tokens }) => `★ ${event?.title}` },\n  slotProps: { eventContent: { class: \'my-content\' } },\n});',
  api: [{ kind: 'Prop', name: 'slots', description: 'Each receives the part state and the resolved tokens; null keeps the built-in content.', type: '{ eventContent?, dayCellHeader?, toolbarStart?, toolbarEnd?, emptyState? }' }, { kind: 'Prop', name: 'slotProps', description: 'Class and style of the slot wrapper; overflow is clipped by --war-cal-slot-overflow.', type: 'Record<slot, { class?, style? }>' }],
  options: { view: 'week', slots: {} },
  controls: ({ doc, calendar }) => {
    let variant = 'default';
    let name = '';
    let hasButton = false;
    const apply = (): void =>
      setDemoOptions(calendar, {
        slots: {
          eventContent: ({ event }) => (variant === 'avatar' ? `(${event?.title.charAt(0)}) ${event?.title}` : variant === 'compact' ? '●' : null),
          toolbarEnd: () => (hasButton ? action(doc, 'Custom', () => {}) : null),
        },
        slotProps: { eventContent: { class: name } },
      });
    return [
      choice(doc, 'Event content', ['default', 'avatar', 'compact'], variant, (value) => {
        variant = value;
        apply();
      }),
      createTextField(doc, 'Slot class', name, (value) => {
        name = value;
        apply();
      }),
      toggle(doc, 'toolbarEnd button', hasButton, (value) => {
        hasButton = value;
        apply();
      }),
    ];
  },
});
