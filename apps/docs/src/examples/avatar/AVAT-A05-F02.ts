import {
  avatar,
  avatarExample,
  avatarSource,
  log,
  panel,
} from '../../lib/avatar-example.js';

const KEYMAP = [
  'Enter: activate the avatar (change avatar)',
  'Space: activate the avatar (change avatar)',
  'Escape: dismiss the tooltip without moving focus',
];

export default avatarExample(
  {
    featureId: 'AVAT-A05-F02',
    title: 'Keyboard map',
    description:
      'Enter and Space activate the avatar, Escape dismisses its tooltip. Tab, arrows and browser shortcuts are never taken. The map is published as help text.',
    expectedBehavior:
      'Focus the avatar and press a key: each key logs its action and the panel lists the key map.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Ana Lopez'],
        ['interactive', true],
        ['tooltip-text', 'Ana Lopez, team lead'],
      ]);
      const keys = log(doc);
      const map = doc.createElement('ul');
      map.style.margin = '0';
      map.style.paddingInlineStart = 'var(--war-space-lg)';
      for (const line of KEYMAP) {
        const item = doc.createElement('li');
        item.textContent = line;
        map.append(item);
      }
      element.addEventListener('war-key', (event) => {
        const { key, action } = (
          event as CustomEvent<{ key: string; action: string }>
        ).detail;
        keys.add(`${key} → ${action}`);
      });
      target.append(panel(doc, element, map, keys.element));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['interactive', true],
      ['tooltip-text', 'Ana Lopez, team lead'],
    ]),
);
