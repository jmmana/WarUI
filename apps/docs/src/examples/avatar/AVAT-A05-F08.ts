import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  panel,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'The tooltip appears on hover and, unless show-on-focus is "false", on keyboard focus. Escape dismisses it, it stays while hovered and it is linked to the avatar by description.',
    expectedBehavior:
      'Tab to the avatar or hover it: the details appear; Escape hides them.',
    controls: [check('showOnFocus', 'Show on focus', true)],
    render(target, { showOnFocus }) {
      const doc = target.ownerDocument;
      target.append(
        panel(
          doc,
          avatar(doc, '', [
            ['name', 'Ana Lopez'],
            ['interactive', true],
            ['tooltip-text', 'Ana Lopez · Team lead · Madrid'],
            ['show-on-focus', showOnFocus === true ? 'true' : 'false'],
          ]),
          Object.assign(doc.createElement('p'), {
            textContent: 'Press Tab, then Escape to dismiss.',
          }),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['interactive', true],
      ['tooltip-text', 'Ana Lopez · Team lead · Madrid'],
      ['show-on-focus', 'true'],
    ]),
);
