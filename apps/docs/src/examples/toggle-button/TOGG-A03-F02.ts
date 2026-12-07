import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F02',
    title: 'Multi-select group mode and selected values',
    description:
      'Without exclusive any combination can be pressed; getSelectedValues() lists the pressed values in DOM order.',
    expectedBehavior: 'Press several buttons: the log lists all of them.',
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
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, []),
);
