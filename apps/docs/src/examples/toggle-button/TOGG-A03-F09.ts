import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F09',
    title: 'Clear all selections',
    description:
      'clearGroupSelection() unpresses everything unless an exclusive group disallows empty selections.',
    expectedBehavior:
      'Clear empties the group; with allow-empty false it refuses.',
    controls: [check('allow-empty', 'Allow empty', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(doc, [
        ['exclusive', true],
        ['allow-empty', v['allow-empty'] ? 'true' : 'false'],
      ]) as HTMLElement & Record<string, unknown>;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'No changes yet';
      g.addEventListener('war-group-change', (e) => {
        const d = (e as CustomEvent<{ values: string[]; source: string }>)
          .detail;
        log.textContent = `Selected: ${d.values.join(', ') || 'none'} (${d.source})`;
      });
      const clear = doc.createElement('button');
      clear.textContent = 'Clear';
      clear.addEventListener('click', () => {
        const ok = (
          g as unknown as { clearGroupSelection(): boolean }
        ).clearGroupSelection();
        log.textContent = ok ? 'Cleared' : 'Refused: a selection is required';
      });
      target.append(clear);
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, [['exclusive', true]]),
);
