import {
  choice,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F08',
    title: 'Horizontal and vertical orientation',
    description: 'orientation lays the group out as a row or a column.',
    expectedBehavior: 'The group switches between a row and a stack.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(doc, [
        ['orientation', String(v.orientation)],
      ]) as HTMLElement & Record<string, unknown>;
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
  (frame) => toggleGroupSource(frame, [['orientation', 'vertical']]),
);
