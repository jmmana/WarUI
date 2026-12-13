import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F19',
  title: 'Responsive placement and mobile layout',
  description: 'Position and limits change at breakpoints.',
  expectedBehavior:
    'Changing the simulated width crosses breakpoints: position and maxVisible switch live, and below fullWidthBelow toasts span the screen.',
  controls: [
    text('width', 'Viewport width', '500'),
    text('fullWidthBelow', 'fullWidthBelow', '600'),
  ],
  code: "toaster.responsive = { base: { position: 'bottom-center', maxVisible: 2 }, md: { position: 'top-end' } };\ntoaster.fullWidthBelow = 600;",
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      responsive: Record<string, { position?: string; maxVisible?: number }>;
      fullWidthBelow: number;
      viewportWidth: number;
      requestUpdate: () => void;
      position: string;
    };
    toaster.responsive = {
      base: { position: 'bottom-center', maxVisible: 2 },
      md: { position: 'top-end' },
      xl: { maxVisible: 5 },
    };
    toaster.fullWidthBelow = Number(values.fullWidthBelow);
    toaster.viewportWidth = Number(values.width);
    toaster.requestUpdate();
    button('Fire toast', () =>
      toast(`Width ${String(values.width)}`, { duration: 0 }),
    );
    log(`position now follows the width: ${String(values.width)}px`);
  },
});
