import type { WarButtonStableWidth } from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const cycleLabels = ['Save', 'Saving…', 'Saved ✓'] as const;

export default buttonExample(
  {
    featureId: 'BUTT-A02-F19',
    title: 'Width stability across label and state changes',
    description:
      'stableWidth reserves width for candidate labels or locks initial measured width so neighbouring buttons never shift across label or loading changes.',
    expectedBehavior:
      'With stableWidth enabled, cycling Save -> Saving… -> Saved ✓ keeps the Cancel button stationary. Candidate spans remain aria-hidden.',
    controls: [
      choice('mode', 'stableWidth mode', 'candidates', [
        'off',
        'lock',
        'candidates',
      ]),
      choice('step', 'Active label', 'Save', [...cycleLabels]),
      check('loading', 'Loading', false),
    ],
    render(target, { mode, step, loading }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-sm)';
      row.style.alignItems = 'center';

      const saveBtn = button(doc, String(step)) as HTMLElement & {
        stableWidth: WarButtonStableWidth;
      };
      saveBtn.stableWidth =
        mode === 'candidates'
          ? [...cycleLabels]
          : mode === 'lock'
            ? 'lock'
            : false;
      if (loading) saveBtn.setAttribute('loading', '');

      const cancelBtn = button(doc, 'Cancel', [['variant', 'outlined']]);
      row.append(saveBtn, cancelBtn);
      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save', [
      ['stable-width', '["Save","Saving…","Saved ✓"]'],
    ]),
);
