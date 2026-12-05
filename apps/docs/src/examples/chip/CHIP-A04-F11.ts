import {
  chipGroup,
  groupExample,
  groupSource,
  logEvents,
} from '../../lib/chip-example.js';

export default groupExample(
  {
    featureId: 'CHIP-A04-F11',
    title: 'Imperative API',
    description:
      'WarChipGroup exposes add(), remove(value), clear() and focus() methods that work safely even before mount or across rapid mutations.',
    expectedBehavior:
      'Use the Add, Remove first, Focus and Clear buttons to drive the group imperatively and observe typed events.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Imperative chips'],
        ['item-variant', 'input'],
        ['unique', true],
      ]) as HTMLElement & {
        items?: string[];
        add?: (item: unknown) => boolean;
        remove?: (...args: [unknown?]) => boolean;
        clear?: () => boolean;
      };
      // Safe before mount
      group.add?.('Alpha');
      group.add?.('Beta');

      let count = 1;
      const bar = doc.createElement('div');
      bar.style.display = 'flex';
      bar.style.flexWrap = 'wrap';
      bar.style.gap = 'var(--war-space-sm)';
      bar.style.marginBlockStart = 'var(--war-space-sm)';

      const mkBtn = (text: string, onClick: () => void): HTMLElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', onClick);
        return b;
      };

      bar.append(
        mkBtn('add()', () => {
          group.add?.(`Tag ${count++}`);
        }),
        mkBtn('remove(first)', () => {
          const first = group.items?.[0];
          if (first !== undefined) group.remove?.(first);
        }),
        mkBtn('clear()', () => {
          group.clear?.();
        }),
        mkBtn('focus()', () => {
          group.focus();
        }),
      );

      target.append(group, bar);
      logEvents(target, group, ['war-add', 'war-remove', 'war-clear', 'war-items-change']);
    },
  },
  (frame) =>
    groupSource(frame, '', [
      ['label', 'Imperative chips'],
      ['item-variant', 'input'],
      ['unique', true],
    ]),
);
