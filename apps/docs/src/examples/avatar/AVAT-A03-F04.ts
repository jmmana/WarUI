import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  status,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A03-F04',
    title: 'Click and link behaviour',
    description:
      'An avatar becomes a link with href or a button with interactive. Both fire the typed war-click event with the name, value and modifier keys; cancelling it stops navigation. Hover styling applies only to hover-capable pointers, focus shows the ring, and disabled avatars ignore clicks and leave the tab order. Unsafe URLs such as javascript: are ignored.',
    expectedBehavior:
      'Clicking the avatar reports a war-click event; when disabled nothing happens.',
    controls: [check('disabled', 'Disabled')],
    render(target, { disabled }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['name', 'Ada Lovelace'],
        ['interactive', true],
      ];
      if (disabled) attrs.push(['disabled', true]);
      const person = avatar(doc, '', attrs);
      const line = status(doc, 'Click or press Enter on the avatar.');
      person.addEventListener('war-click', (event) => {
        const detail = (
          event as CustomEvent<{ name: string; ctrlKey: boolean }>
        ).detail;
        line.textContent = `war-click: ${detail.name}${detail.ctrlKey ? ' (with Ctrl)' : ''}`;
      });
      target.append(person, line);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['href', '/people/ada'],
    ]),
);
