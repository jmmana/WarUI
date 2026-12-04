import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F03',
  title: 'Keyboard shortcut hints',
  description:
    'Shortcut aliases adapt to the operating system and render as readable key hints.',
  expectedBehavior:
    'Focus the button and read the displayed shortcut; Mod resolves to Command or Ctrl.',
  controls: [
    choice('shortcut', 'Shortcut', 'mod+s', [
      'mod+s',
      'mod+shift+p',
      'alt+enter',
    ]),
  ],
  render(target, { shortcut }) {
    const { button, tip } = demo(target);
    tip(button('Save changes'), {
      shortcut: String(shortcut),
      content: 'Save the current document',
      trigger: 'focus hover',
      openDelay: 0,
    });
  },
  source: '<button>Save changes</button>',
  attributes: [
    ['shortcut', 'mod+s'],
    ['content', 'Save the current document'],
    ['trigger', 'focus hover'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'shortcut',
      type: 'string',
      description: 'A plus-separated shortcut; Mod adapts to Command or Ctrl.',
    },
  ],
});
