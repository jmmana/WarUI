import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F17',
  title: 'Reduced motion',
  description: 'Follows prefers-reduced-motion live, or is forced on or off.',
  expected: 'Reduced: changes are instant. never ignores the user setting: use it only with an explicit app preference.',
  source: 'const calendar = new WarCalendar(host, { navigationTransition: \'slide\', reducedMotion: \'system\' });',
  api: [{ kind: 'Prop', name: 'reducedMotion', description: '\'never\' overrides the accessibility setting of the user: avoid it. Animations of your own classes must honour the media query themselves.', type: '\'system\' | \'always\' | \'never\'' }],
  options: { navigationTransition: 'slide', reducedMotion: 'system' },
  controls: ({ doc, calendar }) => [
    choice(doc, 'reducedMotion', ['system', 'always', 'never'], 'system', (value) => setDemoOptions(calendar, { reducedMotion: value as 'system' })),
    toggle(doc, 'Emulate reduced motion', false, (on) => setDemoOptions(calendar, { reducedMotion: on ? 'always' : 'system' })),
  ],
});
