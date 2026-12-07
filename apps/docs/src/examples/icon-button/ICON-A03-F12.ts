import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F12',
    title: 'Dropdown arrow and menu',
    description:
      'menu adds a caret and a menu slot opened by the button; Escape or an outside click closes it.',
    expectedBehavior: 'Click to open the menu and pick an item.',
    controls: [check('menu', 'Menu', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Open the menu');
      const btn = iconButton(doc, 'More', [
        ['icon', 'menu'],
        ...(v.menu ? ([['menu', true]] as const) : []),
      ]);
      const list = doc.createElement('div');
      list.slot = 'menu';
      for (const name of ['Rename', 'Duplicate']) {
        const item = doc.createElement('button');
        item.textContent = name;
        item.addEventListener('click', () => {
          log.textContent = `Chose ${name}`;
        });
        list.append(item);
      }
      btn.append(list);
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'More'],
      ['icon', 'menu'],
      ['menu', true],
    ]),
);
