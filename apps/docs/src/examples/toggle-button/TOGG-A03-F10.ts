import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F10',
    title: 'Equal-width distribution',
    description:
      'equal-width gives every button the same width even when the labels differ.',
    expectedBehavior: 'The buttons share the available width evenly.',
    controls: [check('equal-width', 'Equal width', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(
        doc,
        [...(v['equal-width'] ? ([['equal-width', true]] as const) : [])],
        ['Day', 'Week', 'A longer month label'],
      ) as HTMLElement & Record<string, unknown>;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'No changes yet';
      g.addEventListener('war-group-change', (e) => {
        const d = (e as CustomEvent<{ values: string[]; source: string }>)
          .detail;
        log.textContent = `Selected: ${d.values.join(', ') || 'none'} (${d.source})`;
      });
      target.append(g, log);
    },
  },
  (frame) =>
    toggleGroupSource(
      frame,
      [['equal-width', true]],
      ['Day', 'Week', 'A longer month label'],
    ),
);
