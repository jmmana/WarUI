import {
  WAR_TEXT_AREA_REFERENCE_STATES,
  type WarTextArea,
} from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Ships a canonical `referenceStates` gallery for screenshot/a11y checks and an optional local-only `diagnostics()` panel (off in production) with seed replay.',
    expectedBehavior:
      'Switching reference state and theme updates the preview and populates local timings and warnings in the keyboard-operable diagnostics panel.',
    controls: [
      choice(
        'state',
        'Reference state',
        'default',
        WAR_TEXT_AREA_REFERENCE_STATES.map((s) => s.id),
      ),
      choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark', 'high-contrast']),
    ],
    render(target, { state, theme }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Reference state preview'],
        ['diagnostics-panel', true],
      ]) as WarTextArea;

      el.applyReferenceState(String(state));
      if (theme !== 'auto') {
        el.theme = String(theme) as WarTextArea['theme'];
      }

      const summary = readout(doc);
      void el.updateComplete.then(() => {
        const report = el.diagnostics();
        summary.textContent = `referenceStates=${report.referenceStateCount} | active=[${report.activeStates.join(', ')}] | warnings=${report.warnings.length}`;
      });

      target.append(stack(doc, el, summary));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Reference state preview'],
      ['diagnostics-panel', true],
    ]),
);
