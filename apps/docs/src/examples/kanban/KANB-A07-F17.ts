import { KANBAN_DEFAULT_KEYS, type KanbanCommandId } from '@warlockcode/warui';
import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

/** One editable binding per built-in command; an empty field turns it off. */
function createKeyTable(
  document: Document,
  change: (id: KanbanCommandId, keys: string[] | false) => void,
): HTMLElement {
  const table = document.createElement('table');
  table.createCaption().textContent = 'Key bindings';
  for (const [id, keys] of Object.entries(KANBAN_DEFAULT_KEYS)) {
    const row = table.insertRow();
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = id;
    const field = document.createElement('input');
    field.value = keys.join(' ');
    field.setAttribute('aria-label', `Keys of ${id}`);
    field.addEventListener('change', () => {
      const next = field.value.split(' ').filter(Boolean);
      change(id as KanbanCommandId, next.length ? next : false);
    });
    row.append(name);
    row.insertCell().append(field);
  }
  const panel = document.createElement('div');
  panel.style.cssText = 'max-block-size:14rem; overflow:auto;';
  panel.tabIndex = 0;
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Key bindings');
  panel.append(table);
  return panel;
}

export default {
  featureId: 'KANB-A07-F17',
  title: 'Your own shortcuts',
  description: 'Change, add or turn off the keys of any command.',
  expectedBehavior:
    'A change applies at once. Giving two commands the same key, or using Tab or Escape, shows a warning. An empty field turns the command off.',
  status: 'experimental',
  controls: [choice('platform', 'Platform', 'auto', ['auto', 'mac', 'other'])],
  api: [
    {
      kind: 'Property',
      name: 'keyboard.keymap',
      type: 'Partial<Record<KanbanCommandId, string | string[] | false>>',
      description:
        'Keys per command; Mod is Cmd on macOS and Ctrl elsewhere. KANBAN_DEFAULT_KEYS lists the built-in ones. war-keymap-conflict and war-command report.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, keyboard: { keymap: { 'card.moveToTop': 'Alt+Home' } } });",
  ),
  render(target, values) {
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    const keymap: Partial<Record<KanbanCommandId, string[] | false>> = {};
    const apply = (): void => {
      board.keyboard = {
        platform:
          values.platform === 'mac' || values.platform === 'other'
            ? values.platform
            : 'auto',
        keymap: { ...keymap },
      };
    };
    board.addEventListener('war-keymap-conflict', (event) => {
      const { binding, commandIds } = (
        event as CustomEvent<{ binding: string; commandIds: string[] }>
      ).detail;
      log(`${binding} is taken or reserved: ${commandIds.join(', ')}`);
    });
    board.addEventListener('war-command', (event) => {
      log((event as CustomEvent<{ commandId: string }>).detail.commandId);
    });
    target.append(
      createKeyTable(target.ownerDocument, (id, keys) => {
        keymap[id] = keys;
        apply();
      }),
    );
    apply();
  },
} satisfies Example;
