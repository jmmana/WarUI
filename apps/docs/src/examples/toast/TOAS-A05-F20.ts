import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F20',
  title: 'Region landmarks and hotkey navigation across stacks',
  description: 'F8 jumps focus into a toast region and cycles through regions.',
  expectedBehavior:
    'Press the hotkey: focus enters the newest region, pausing its timers. Press again to move to the next region. Escape returns to where you were.',
  controls: [
    text('hotkey', 'Hotkey', 'F8'),
    text('label', 'Region label', 'Alerts'),
  ],
  code: "toaster.hotkey = 'F8';\ntoaster.regionLabel = 'Alerts';\ntoaster.focus();",
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      hotkey: string | null;
      regionLabel: string;
      focus: () => void;
    };
    toaster.hotkey = String(values.hotkey) || null;
    toaster.regionLabel = String(values.label);
    region.addEventListener('war-toaster-region-focus', (event) =>
      log(
        `region focus: ${(event as CustomEvent<{ label: string }>).detail.label}`,
      ),
    );
    button('Fire toast with action', () =>
      toast('Item deleted', {
        duration: 0,
        actions: [{ id: 'undo', label: 'Undo' }],
      }),
    );
    button('Focus region (toaster.focus())', () => toaster.focus());
    log(`press ${String(values.hotkey) || '(disabled)'} to enter the region`);
  },
});
