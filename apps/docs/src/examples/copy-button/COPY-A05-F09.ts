import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'Draws borders, focus rings and disabled states with system colour keywords in forced-colors mode and pairs every state with icons and labels.',
    expectedBehavior:
      'Toggle forced-colours preview: idle, copied and disabled buttons remain distinct through borders, icons and text.',
    controls: [toggle('preview', 'Forced-colours preview', true)],
    render(target, state) {
      const row = stage(
        target,
        'div',
        '',
        'display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center',
      );
      const previewAttr: [string, string | true][] = state.preview
        ? [['forced-preview', true]]
        : [];
      plainButton(row, 'Idle button', [
        ['value', 'one'],
        ...previewAttr,
      ]);
      const copied = plainButton(row, 'Copied state', [
        ['value', 'two'],
        ['success-duration', '0'],
        ...previewAttr,
      ]) as HTMLElement & { copy?: () => Promise<unknown> };
      void copied.copy?.();
      plainButton(row, 'Disabled', [
        ['value', 'three'],
        ['soft-disabled', true],
        ['disabled-reason', 'Read only'],
        ['show-reason', true],
        ...previewAttr,
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'High contrast copy', [
      ['value', 'WARUI-HC'],
      ['forced-preview', true],
    ]),
);
