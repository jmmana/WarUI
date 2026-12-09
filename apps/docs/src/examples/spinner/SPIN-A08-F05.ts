import {
  action,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F05',
    title:
      'Angular WarLoadingOverlayDirective for container-scoped loading overlays',
    description:
      'Provides an attribute directive ([warLoadingOverlay]="isSaving()") in @warlockcode/warui-angular that mounts a container-scoped WarSpinner overlay cleanly over any card or form and applies inert when warLoadingBlock is enabled.',
    expectedBehavior:
      'Clicking Save overlays the spinner cleanly over the form card and removes it automatically after 2s without leaving stray inline styles.',
    controls: [check('block', 'warLoadingBlock', true)],
    api: [
      {
        kind: 'directive',
        name: '[warLoadingOverlay], warLoadingLabel, warLoadingBlock',
        description:
          'Standalone Angular directive managing container-scoped overlay and inert locking.',
      },
    ],
    async render(target, { block }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      form.style.position = 'sticky';
      form.style.padding = 'var(--war-space-md)';
      form.style.border =
        'var(--war-border-width) solid var(--war-color-border-subtle)';
      form.style.borderRadius = 'var(--war-radius-md)';
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = 'var(--war-space-xs)';

      const input = doc.createElement('input');
      input.type = 'text';
      input.placeholder = 'Account name';
      const status = paragraph(doc, 'Idle');

      form.append(input, status);

      const trigger = action(doc, 'Save Form (2s)', () => {
        void (async () => {
          const overlay = liveSpinner(doc, [
            ['overlay', true],
            ['loading', true],
            ['label', 'Saving form...'],
          ]);
          overlay.blockInteraction = Boolean(block);
          form.append(overlay);
          status.textContent = 'Saving...';
          await overlay.updateComplete;
          await wait(2000);
          overlay.loading = false;
          overlay.destroy();
          status.textContent = 'Saved (overlay cleaned up)';
        })();
      });

      target.append(panel(doc, trigger, form));
    },
  },
  (frame) =>
    frame === 'angular'
      ? `<form\n  [warLoadingOverlay]="isSaving()"\n  warLoadingLabel="Saving form..."\n  [warLoadingBlock]="true"\n>\n  ...\n</form>`
      : spinnerSource(frame, '', [
          ['overlay', true],
          ['loading', true],
        ]),
);
