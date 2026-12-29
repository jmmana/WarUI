import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, slider, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F16',
  title: 'Motion tokens',
  description: 'Durations and easing of transitions, from tokens and the animations option.',
  expected: 'Changing period animates with the chosen style; disabled motion is instant.',
  source: 'const calendar = new WarCalendar(host, {\n  animations: { style: \'slide\', scale: 1.5, easing: \'linear\' },\n});\ncalendar.on(\'transitionstart\', ({ type }) => console.log(type));',
  api: [{ kind: 'Prop', name: 'animations', description: 'enabled, scale (0 to 2), style and easing. A hidden tab does not animate.', type: '{ enabled?, scale?, style?, easing? }' }, { kind: 'CSS custom property', name: '--war-cal-duration-medium', description: 'Duration of view transitions.', type: 'time' }, { kind: 'Event', name: 'transitionstart / transitionend', description: 'An animation began or ended.', type: '{ type: \'view\' }' }],
  options: { animations: { style: 'slide' } },
  controls: ({ doc, calendar, log }) => {
    calendar.on('transitionstart', ({ type }) => log(`transitionstart ${type}`));
    calendar.on('transitionend', ({ type }) => log(`transitionend ${type}`));
    let animations = { scale: 1, easing: 'ease-out', style: 'slide' as 'none' | 'fade' | 'slide', enabled: true };
    const apply = (next: Partial<typeof animations>): void => setDemoOptions(calendar, { animations: (animations = { ...animations, ...next }) });
    return [
      slider(doc, 'Duration scale', 0, 2, 1, (scale) => apply({ scale }), 0.25),
      choice(doc, 'Easing', ['ease-out', 'linear', 'ease-in-out'], 'ease-out', (easing) => apply({ easing })),
      choice(doc, 'Transition', ['none', 'fade', 'slide'], 'slide', (style) => apply({ style: style as 'fade' })),
      toggle(doc, 'Disable all motion', false, (off) => apply({ enabled: !off })),
    ];
  },
});
