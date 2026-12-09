import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F03',
    title: 'Non-empty selection enforcement',
    description:
      'allow-empty="false" on an exclusive group keeps the current button pressed when it is clicked again.',
    expectedBehavior: 'Clicking the pressed button does nothing.',
    controls: [check('allow-empty', 'Allow empty', false)],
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
      (g.firstElementChild as HTMLElement & { press(): boolean }).press();
      target.append(g, log);
    },
  },
  (frame) =>
    toggleGroupSource(frame, [
      ['exclusive', true],
      ['allow-empty', 'false'],
    ]),
);
