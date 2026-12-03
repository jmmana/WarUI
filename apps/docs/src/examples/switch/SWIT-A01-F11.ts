import { switchExample, switchSource } from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F11',
    title: 'Switch bound to a value list',
    description:
      'Switches that share a group build one list of values in document order.',
    expectedBehavior:
      'Toggling a switch adds or removes its value from the list shown below.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const out = doc.createElement('output');
      const show = (event?: Event) => {
        const { values: list } = (
          event as CustomEvent<{ values: string[] }> | undefined
        )?.detail ?? { values: [] };
        out.textContent = `enabled: [${list.join(', ')}]`;
      };
      for (const name of ['search', 'export', 'sharing']) {
        const el = doc.createElement('war-switch');
        el.setAttribute('group', 'features');
        el.setAttribute('group-label', 'Features');
        el.setAttribute('value', name);
        el.textContent = name;
        el.addEventListener('war-group-change', show);
        target.append(el, doc.createElement('br'));
      }
      target.append(out);
      show();
    },
  },
  (frame) =>
    switchSource(frame, 'search', [
      ['group', 'features'],
      ['value', 'search'],
    ]),
);
