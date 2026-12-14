import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = {
  id: number;
  name: string;
  group: string;
  price: number;
  when: number;
};
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name:
      [
        'Apple',
        'Avocado',
        'Banana',
        'Blueberry',
        'Cherry',
        'Date',
        'Fig',
        'Grape',
      ][i % 8]! + ` ${i + 1}`,
    group: ['Fruit', 'Berry', 'Stone'][i % 3]!,
    price: 1.5 + i * 3.25,
    when: Date.UTC(2026, 11, 13) - i * 5_400_000,
  }));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
void rows;
void wait;

export default datalistExample({
  id: 'DATA-A08-F21',
  title: 'Customisable keymap with an accessible shortcut help panel',
  expected: 'Custom shortcuts can be registered and listed in a help panel.',
  controls: [check('chars', 'Disable character shortcuts', false)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows();
    list.keymap = { help: '?' };
    list.disableCharacterKeyShortcuts = !!values.chars;
    list.registerShortcut('Ctrl+K', () => log('Ctrl+K pressed'));
    list.registerShortcut('g', () => log('g pressed'));
    button('Show help', () => list.showKeyboardHelp());
    list.addEventListener('shortcutConflict', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
