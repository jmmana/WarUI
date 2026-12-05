import {
  chip,
  chipExample,
  chipSource,
  logEvents,
  row,
} from '../../lib/chip-example.js';

function menuItem(doc: Document, action: string, label: string): HTMLElement {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.slot = 'menu';
  btn.setAttribute('role', 'menuitem');
  btn.setAttribute('data-action', action);
  btn.textContent = label;
  return btn;
}

export default chipExample(
  {
    featureId: 'CHIP-A04-F08',
    title: 'Chip menus and actions',
    description:
      'Setting menu renders an actions button that opens a keyboard-navigable popup containing slotted menu items. Arrows, Home, End, Escape and outside clicks work automatically.',
    expectedBehavior:
      'Open the actions menu with pointer or keyboard and select an item to emit war-menu-select and restore focus.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Release v1.1'],
        ['menu', true],
        ['menu-label', 'Tag actions'],
      ]);
      el.append(
        menuItem(doc, 'rename', 'Rename'),
        menuItem(doc, 'duplicate', 'Duplicate'),
        menuItem(doc, 'archive', 'Archive'),
      );
      target.append(row(doc, el));
      logEvents(target, el, ['war-menu-toggle', 'war-menu-select']);
    },
  },
  (frame) =>
    chipSource(
      frame,
      '\n  <button slot="menu" role="menuitem" data-action="rename">Rename</button>\n  <button slot="menu" role="menuitem" data-action="archive">Archive</button>\n',
      [
        ['label', 'Release v1.1'],
        ['menu', true],
        ['menu-label', 'Tag actions'],
      ],
    ),
);
