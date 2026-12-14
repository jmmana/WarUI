import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F17',
  title: 'Portal target configuration',
  description: 'Choose where the region is mounted.',
  expectedBehavior:
    'The inspector line shows the parent the region moved to. Inline keeps it where it was written; an unresolvable selector falls back to body.',
  controls: [
    choice('target', 'Portal target', 'body', [
      'body',
      '#custom-root',
      '#missing',
      'inline',
    ]),
  ],
  code: "toaster.portalTarget = '#custom-root';  // or an element, or () => element",
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      portalTarget?: string;
      disablePortal: boolean;
      parentElement: Element | null;
    };
    button('Apply target', () => {
      const mode = String(values.target);
      if (mode === 'inline') toaster.disablePortal = true;
      else {
        toaster.disablePortal = false;
        toaster.portalTarget = mode;
      }
      toaster.parentElement?.append(region);
      toast('Mounted', { duration: 0 });
      log(
        `region parent: ${region.parentElement?.tagName.toLowerCase() ?? 'none'}${region.parentElement?.id ? '#' + region.parentElement.id : ''}`,
      );
    });
  },
});
