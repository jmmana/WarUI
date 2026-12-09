import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F11',
    title: 'Coordinated group-change event',
    description:
      'war-group-change reports value, values, pressedCount, totalCount and source for user and programmatic changes.',
    expectedBehavior: 'Every change logs the structured payload.',
    controls: [check('exclusive', 'Exclusive', false)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(doc, [
        ...(v.exclusive ? ([['exclusive', true]] as const) : []),
      ]) as HTMLElement & Record<string, unknown>;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'No changes yet';
      g.addEventListener('war-group-change', (e) => {
        const d = (e as CustomEvent<{ values: string[]; source: string }>)
          .detail;
        log.textContent = `Selected: ${d.values.join(', ') || 'none'} (${d.source})`;
      });
      g.addEventListener('war-group-change', (e) => {
        log.textContent = JSON.stringify((e as CustomEvent).detail);
      });
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, []),
);
