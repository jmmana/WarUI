import { auditSpinnerCsp } from '@warlockcode/warui';
import {
  action,
  card,
  choice,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F07',
    title: 'Strict Content Security Policy (CSP) compliance',
    description:
      'Operates under strict `style-src \'self\'` CSP headers with zero inline `<style>` tags, using Constructable Stylesheets (`adoptedStyleSheets`) and CSSOM `style.setProperty()` updates for progress arcs.',
    expectedBehavior:
      'All animations, variant switches, and progress updates run with `0` CSP violations and `0` inline `<style>` tags.',
    controls: [
      choice('variant', 'Variant', 'primary', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
      ]),
      choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark']),
    ],
    render(target, { variant, theme }) {
      const doc = target.ownerDocument;
      let violations = 0;
      const onViolation = (): void => {
        violations += 1;
        sync();
      };
      doc.addEventListener('securitypolicyviolation', onViolation);

      const spinner = liveSpinner(doc, [
        ['determinate', true],
        ['value', '35'],
        ['show-value', true],
        ['variant', String(variant)],
        ['theme', String(theme)],
        ['label', 'CSP-safe progress'],
      ]);
      const report = paragraph(doc, '');

      const sync = (): void => {
        const audit = auditSpinnerCsp(spinner);
        report.textContent = `CSP violations: ${violations} · Inline <style> tags: ${audit.inlineStyleTags} · adoptedStyleSheets: ${audit.adoptedStyleSheets} · Compliant: ${String(audit.cspCompliant)}`;
      };

      const stepProgress = (): void => {
        spinner.value = (spinner.resolvedValue + 20) % 105;
        void spinner.updateComplete.then(sync);
      };

      void spinner.updateComplete.then(sync);
      target.append(
        panel(
          doc,
          card(doc, spinner),
          action(doc, 'Animate Progress', stepProgress),
          report,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '35'],
      ['show-value', true],
      ['label', 'CSP-safe progress'],
    ]),
);
