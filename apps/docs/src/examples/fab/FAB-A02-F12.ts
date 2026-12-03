import {
  check,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F12',
    title: 'Dial with menu semantics',
    description:
      'menu exposes the dial as a menu of menuitems: roving arrow keys, Home and End, typeahead by label and single-character shortcuts shown with aria-keyshortcuts.',
    expectedBehavior:
      'Focus the FAB and press an arrow key to open; arrows, Home, End, letters and the shortcuts then move or activate.',
    controls: [check('menu', 'Menu semantics', true)],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ...(values.menu ? ([['menu', true]] as [string, true][]) : []),
        ['open', true],
      ];
      mountDial(target, attributes, [
        { id: 'mail', label: 'Mail', icon: '✉', shortcut: 'm' },
        { id: 'chat', label: 'Chat', icon: '☺', shortcut: 'c' },
        { id: 'call', label: 'Call', icon: '☎', shortcut: 'p' },
      ]);
    },
  },
  (frame) =>
    dialSource(
      frame,
      [['menu', true]],
      [
        { id: 'mail', label: 'Mail', icon: '✉', shortcut: 'm' },
        { id: 'chat', label: 'Chat', icon: '☺', shortcut: 'c' },
        { id: 'call', label: 'Call', icon: '☎', shortcut: 'p' },
      ],
    ),
);
