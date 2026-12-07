import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F01',
    title: 'Exclusive single-active group mode',
    description:
      'exclusive makes the group keep only one pressed button; selecting another unpresses the previous one.',
    expectedBehavior: 'Pressing a button releases its siblings.',
    controls: [check('exclusive', 'Exclusive', true)],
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
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, [['exclusive', true]]),
);
