import { validateSpinnerConfig } from '@warlockcode/warui';
import {
  action,
  card,
  eventLog,
  liveSpinner,
  panel,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F11',
    title: 'Dev-mode configuration diagnostics',
    description:
      'Detects common spinner integration mistakes in development—such as passing `value` on `dots` / `bars` / `pulse` variants, setting `block-interaction="true"` on `mode="inline"`, or passing non-positive `stall-timeout-ms`.',
    expectedBehavior:
      'Simulating misconfigurations surfaces actionable diagnostic messages while production builds strip dev-mode warnings.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['type', 'dots'],
        ['label', 'Diagnostics preview'],
      ]);
      const log = eventLog(doc);

      const inspect = (
        label: string,
        patch: {
          type?: string;
          mode?: 'inline' | 'overlay' | 'fullscreen';
          value?: number;
          hasValueAttr?: boolean;
          blockInteraction?: boolean;
          hasBlockInteractionAttr?: boolean;
          stallTimeoutMs?: number;
          hasStallTimeoutAttr?: boolean;
        },
      ): void => {
        const findings = validateSpinnerConfig({
          type: patch.type ?? 'ring',
          mode: patch.mode ?? 'inline',
          size: 'md',
          value: patch.value ?? 0,
          hasValueAttr: patch.hasValueAttr ?? false,
          determinate: false,
          blockInteraction: patch.blockInteraction ?? true,
          hasBlockInteractionAttr: patch.hasBlockInteractionAttr ?? false,
          stallTimeoutMs: patch.stallTimeoutMs,
          hasStallTimeoutAttr: patch.hasStallTimeoutAttr ?? false,
          decorative: false,
          cancelable: false,
          announce: false,
          roleMode: 'auto',
        });
        if (findings.length === 0) {
          log.add(`${label}: 0 warnings`);
          return;
        }
        for (const item of findings) {
          log.add(`[${item.code}] ${item.message}`);
        }
      };

      const buttons = doc.createElement('div');
      buttons.style.display = 'flex';
      buttons.style.flexWrap = 'wrap';
      buttons.style.gap = 'var(--war-space-xs)';
      buttons.append(
        action(doc, 'Simulate Value on Dots Variant', () => {
          spinner.type = 'dots';
          inspect('dots + value=50', {
            type: 'dots',
            value: 50,
            hasValueAttr: true,
          });
        }),
        action(doc, 'Simulate Inline blockInteraction', () => {
          inspect('inline + blockInteraction', {
            mode: 'inline',
            blockInteraction: true,
            hasBlockInteractionAttr: true,
          });
        }),
        action(doc, 'Simulate Invalid stallTimeoutMs', () => {
          inspect('stallTimeoutMs=-100', {
            stallTimeoutMs: -100,
            hasStallTimeoutAttr: true,
          });
        }),
        action(doc, 'Clear Log', () => {
          log.element.replaceChildren();
        }),
      );

      target.append(panel(doc, buttons, card(doc, spinner), log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'ring'],
      ['determinate', true],
      ['value', '50'],
      ['label', 'Valid determinate ring'],
    ]),
);
