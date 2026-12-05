import {
  check,
  chipGroup,
  groupExample,
  groupSource,
  logOf,
} from '../../lib/chip-example.js';

export default groupExample(
  {
    featureId: 'CHIP-A04-F09',
    title: 'Change events and details',
    description:
      'Mutations fire cancelable intent events (war-add, war-remove, war-clear) before committing, followed by war-items-change and war-filters-change. Throwing listeners never leave the group in a broken state.',
    expectedBehavior:
      'Add or remove chips to inspect exact event order; enable Cancel removals to prevent removal via event.preventDefault().',
    controls: [check('cancelRemove', 'Cancel removals', false)],
    render(target, { cancelRemove }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Ordered events'],
        ['item-variant', 'input'],
        ['filters', true],
      ]) as HTMLElement & {
        items?: string[];
        add?: (item: unknown) => boolean;
      };
      group.items = ['Alpha', 'Beta'];
      const log = logOf(doc, 8);
      for (const name of [
        'war-add',
        'war-remove',
        'war-clear',
        'war-items-change',
        'war-filters-change',
      ]) {
        group.addEventListener(name, (event) => {
          if (name === 'war-remove' && cancelRemove) {
            event.preventDefault();
            log.add(`${name} (cancelled)`);
            return;
          }
          log.add(`${name}: ${JSON.stringify((event as CustomEvent).detail)}`);
        });
      }
      let n = 1;
      const addBtn = doc.createElement('button');
      addBtn.type = 'button';
      addBtn.textContent = 'Add chip';
      addBtn.style.marginBlockStart = 'var(--war-space-sm)';
      addBtn.addEventListener('click', () => {
        group.add?.(`Item ${n++}`);
      });

      target.append(group, addBtn, log.element);
    },
  },
  (frame) =>
    groupSource(frame, '', [
      ['label', 'Ordered events'],
      ['item-variant', 'input'],
      ['filters', true],
    ]),
);
