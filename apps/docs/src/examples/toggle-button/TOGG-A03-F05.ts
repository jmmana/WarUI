import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F05',
    title: 'Group-level change summary',
    description:
      'buildToggleGroupSummary() returns selectedValues, selectedCount, totalCount and exclusive for a set of buttons.',
    expectedBehavior: 'The summary line follows the selection.',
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
      g.addEventListener('war-group-change', () => {
        const s = (g as unknown as { summary(): unknown }).summary();
        log.textContent = JSON.stringify(s);
      });
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, []),
);
