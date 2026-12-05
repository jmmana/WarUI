import {
  card,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F12',
    title: 'Button & form control automatic loading state pairing',
    description:
      'Works seamlessly inside WarButton (loading="true") or custom form buttons — automatically sizing to xs/sm, inheriting currentColor, and preserving button width so clicking Submit never causes layout jump.',
    expectedBehavior:
      'Button displays the spinner smoothly with matching text color, zero width jump, and no duplicate screen-reader utterances.',
    controls: [check('loading', 'Button Loading state', true)],
    api: [
      {
        kind: 'attribute',
        name: 'size="xs" | "sm", color="current", decorative="true"',
        description:
          'Compact currentColor inline spinner integration inside busy buttons and form controls.',
      },
    ],
    async render(target, { loading }) {
      const doc = target.ownerDocument;
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.justifyContent = 'center';
      btn.style.gap = 'var(--war-space-xs)';
      btn.style.minBlockSize = '40px';
      btn.style.paddingInline = 'var(--war-space-md)';
      btn.style.background = 'var(--war-color-primary)';
      btn.style.color = 'var(--war-color-on-primary)';
      btn.style.border = 'none';
      btn.style.borderRadius = 'var(--war-radius-md)';
      btn.setAttribute('aria-busy', String(Boolean(loading)));

      const spin = liveSpinner(doc, [
        ['size', 'xs'],
        ['color', 'current'],
        ['decorative', 'true'],
      ]);
      spin.active = Boolean(loading);

      const text = doc.createElement('span');
      text.textContent = 'Create Account';
      btn.append(spin, text);

      const status = paragraph(
        doc,
        `Button aria-busy=${String(Boolean(loading))} · Spinner color=current, decorative=true, size=xs`,
      );

      target.append(panel(doc, card(doc, btn), status));
      await spin.updateComplete;
    },
  },
  (frame) =>
    frame === 'html'
      ? `<button type="submit" aria-busy="true">\n  ${spinnerSource(frame, '', [['size', 'xs'], ['color', 'current'], ['decorative', 'true']])}\n  Create Account\n</button>`
      : spinnerSource(frame, '', [
          ['size', 'xs'],
          ['color', 'current'],
          ['decorative', 'true'],
        ]),
);
