import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F06',
    title: 'Item-level semantics',
    description: 'Give every tip in a group a name, value and position.',
    expectedBehavior:
      'Choose an item. The inspector shows its name, value, position and size, and the description speaks the position.',
    controls: [choice('item', 'Item', '1', ['1', '2', '3'])],
    render(target, { item }) {
      const { button, tip, output } = demo(target);
      const inspector = output('');
      const tips = ['Cut', 'Copy', 'Paste'].map((name) =>
        tip(button(name), { group: 'edit', content: `${name} the selection.` }),
      );
      const selected = tips[Math.max(0, Number(item) - 1)] ?? tips[0]!;
      const info = selected.item();
      inspector.textContent = `Name: ${info.name} | Value: ${info.value} | Position: ${info.position} of ${info.size}`;
    },
  },
  '<button type="button">Copy</button>',
  [
    ['group', 'edit'],
    ['content', 'Copy the selection.'],
  ],
);
