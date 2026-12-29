import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import { check, choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F09',
  title: 'See where a keyboard move lands',
  description: 'A placeholder and a highlighted column follow the arrow keys.',
  expectedBehavior:
    'Focus a card, press Space and use the arrows. The placeholder marks the place, its column is tinted and, with auto-scroll on, stays in view.',
  status: 'experimental',
  controls: [
    choice('placeholder', 'Placeholder', 'outline', [
      'outline',
      'ghost-card',
      'line',
    ]),
    check('scroll', 'Auto-scroll on move', true),
    check('highlight', 'Highlight the target column', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'keyboard.movePlaceholder',
      type: "'line' | 'outline' | 'ghost-card' | (card) => Node",
      default: 'line',
      description: 'How the place of a keyboard move looks.',
    },
    {
      kind: 'Property',
      name: 'keyboard.autoScrollOnMove / targetColumnHighlight',
      type: 'boolean',
      default: 'true',
      description: 'Scroll to the place; tint the target column.',
    },
  ],
  sources: workSources("board.keyboard = { movePlaceholder: 'outline' };"),
  render(target, values) {
    const board = createWorkBoard(target, { reorderable: true });
    board.cards = Array.from({ length: 40 }, (_, at) => ({
      id: `long-${at}`,
      title: `Task ${at + 1}`,
      columnId: board.columns[0]!.id,
    }));
    board.style.blockSize = '24rem';
    board.keyboard = {
      movePlaceholder: String(values.placeholder ?? 'outline') as 'outline',
      autoScrollOnMove: values.scroll !== false,
      targetColumnHighlight: values.highlight !== false,
    };
  },
} satisfies Example;
