import {
  choice,
  switchExample,
  switchSource,
  liveSwitch,
  actionButton,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F04',
    title: 'Indeterminate or mixed state',
    description:
      'A master switch shows mixed when its children differ and a click resolves it by rule.',
    expectedBehavior:
      'Toggling children shows the master as mixed; clicking the master resolves it by the chosen rule.',
    controls: [
      choice('resolve', 'Resolve mode', 'on', ['on', 'off', 'previous']),
    ],
    render(target, values) {
      const master = liveSwitch(target, 'All features', [
        ['resolve-mode', String(values.resolve)],
      ]);
      const children = ['Mail', 'Chat', 'Calls'].map((name) => {
        const child = target.ownerDocument.createElement(
          'war-switch',
        ) as HTMLElement & Record<string, unknown>;
        child.textContent = name;
        target.append(child);
        return child;
      });
      const sync = () => {
        const on = children.filter((c) => c.checked).length;
        master.checked = on === children.length;
        master.indeterminate = on > 0 && on < children.length;
      };
      children.forEach((c) =>
        c.addEventListener('war-change', () => queueMicrotask(sync)),
      );
      master.addEventListener('war-change', (event) => {
        const { checked } = (event as CustomEvent<{ checked: boolean }>).detail;
        children.forEach((c) => (c.checked = checked));
      });
      children[0]!.checked = true;
      sync();
    },
  },
  (frame) =>
    switchSource(frame, 'All features', [
      ['indeterminate', true],
      ['resolve-mode', 'on'],
    ]),
);
