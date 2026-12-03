import {
  avatar,
  avatarExample,
  avatarSource,
  number,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A03-F09',
    title: 'Tooltip with the name',
    description:
      'With the tooltip attribute the avatar shows its full name on hover or keyboard focus, after tooltip-delay milliseconds (0 to 5000). Escape dismisses it, touch pointers do not open it, long names wrap, and an empty name shows no tooltip. The accessible name always comes from the name attribute, not from the tooltip.',
    expectedBehavior:
      'Hovering or focusing the avatar shows the name after the delay; Escape hides it.',
    controls: [number('delay', 'Delay (ms)', 400, 0, 2000)],
    render(target, { delay }) {
      const doc = target.ownerDocument;
      const person = avatar(doc, '', [
        ['name', 'Margaret Hamilton'],
        ['interactive', true],
        ['tooltip', true],
        ['tooltip-delay', String(delay)],
      ]);
      person.style.margin = 'var(--war-space-xl, 2rem) var(--war-space-lg)';
      target.append(person);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Margaret Hamilton'],
      ['tooltip', true],
      ['tooltip-delay', '400'],
    ]),
);
