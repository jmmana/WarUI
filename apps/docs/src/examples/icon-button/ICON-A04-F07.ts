import {
  check,
  iconButtonGroup,
  iconButtonGroupExample as example,
  iconButtonGroupSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F07',
    title: 'Data-driven button lists',
    description:
      'Set items to an array of { id, label, icon, toggle, disabled, priority }; buttons are keyed by id so updates only touch what changed.',
    expectedBehavior: 'Add and remove items; the log reports clicks.',
    controls: [check('extra', 'Extra item', false)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const g = iconButtonGroup(
        doc,
        [['attached', true]],
        [],
      ) as HTMLElement & { items: unknown };
      g.items = [
        { id: 'bold', label: 'Bold', icon: 'bold', toggle: true },
        { id: 'link', label: 'Link', icon: 'link' },
        ...(v.extra ? [{ id: 'more', label: 'More', icon: 'menu' }] : []),
      ];
      g.addEventListener('war-item-click', (e) => {
        log.textContent = `Clicked ${(e as CustomEvent<{ id: string }>).detail.id}`;
      });
      target.append(g, log);
    },
  },
  (frame) => source(frame, [['attached', true]]),
);
