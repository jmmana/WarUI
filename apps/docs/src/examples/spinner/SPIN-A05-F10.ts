import {
  attrs,
  card,
  check,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F10',
    title: 'Decorative vs. informative spinner distinction',
    description:
      'Marks inline button spinners `decorative="true"` (`aria-hidden="true"`) when the enclosing control already communicates loading via text or `aria-busy="true"`, preventing redundant screen-reader announcements.',
    expectedBehavior:
      'With `decorative` enabled, the spinner exposes `aria-hidden="true"` and omits `role`; when disabled, it exposes `role="status"`.',
    controls: [check('decorative', 'Decorative', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const button = doc.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-busy', 'true');
      button.style.display = 'inline-flex';
      button.style.alignItems = 'center';
      button.style.gap = 'var(--war-space-xs)';
      button.append('Saving changes... ');

      const el = liveSpinner(doc, [
        ['size', 'xs'],
        ['inline', true],
        ...attrs(values, { decorative: 'decorative' }),
      ]);
      button.append(el);

      const readout = paragraph(doc, '');
      readout.style.fontFamily = 'monospace';
      readout.style.fontSize = 'var(--war-font-size-xs)';
      void el.updateComplete.then(() => {
        readout.textContent = `aria-hidden="${el.getAttribute('aria-hidden') ?? 'none'}" | role="${el.getAttribute('role') ?? 'none'}"`;
      });
      target.append(card(doc, button, readout));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'xs'],
      ['inline', true],
      ['decorative', true],
    ]),
);
