import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F10',
  'Command and action registry integration',
  'Items are built from a command registry.',
  {
    setup: ({ menu, log }) => {
      const registry = new Map<
        string,
        { label: string; enabled: boolean; run: () => void }
      >([
        ['save', { label: 'Save', enabled: true, run: () => log('saved') }],
        [
          'revert',
          { label: 'Revert', enabled: false, run: () => log('reverted') },
        ],
      ]);
      const build = () =>
        [...registry].map(([id, c]) => ({
          id,
          label: c.label,
          disabled: !c.enabled,
          action: c.run,
        }));
      menu.contextItems = build;
      menu.items = build();
    },
    code: "const registry = new Map<string, { label: string; enabled: boolean; run: () => void }>([\n  ['save', { label: 'Save', enabled: true, run: () => log('saved') }],\n  ['revert', { label: 'Revert', enabled: false, run: () => log('reverted') }],\n]);\nconst build = () => [...registry].map(([id, c]) => ({ id, label: c.label, disabled: !c.enabled, action: c.run }));\nmenu.contextItems = build;\nmenu.items = build();",
  },
);
