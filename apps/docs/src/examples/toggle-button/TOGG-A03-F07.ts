import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F07',
    title: 'Connected and segmented layout',
    description:
      'attached joins the buttons with shared borders and rounded outer corners.',
    expectedBehavior: 'The buttons touch each other as one control.',
    controls: [check('attached', 'Attached', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(doc, [
        ['exclusive', true],
        ...(v.attached ? ([['attached', true]] as const) : []),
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
  (frame) =>
    toggleGroupSource(frame, [
      ['exclusive', true],
      ['attached', true],
    ]),
);
