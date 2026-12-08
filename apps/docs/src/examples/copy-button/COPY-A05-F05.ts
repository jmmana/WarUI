import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F05',
    title: 'Data as text alternative',
    description:
      'Exposes the copied content and current status as structured text via describe(), either hidden, screen-reader-only or visible.',
    expectedBehavior:
      'Switch visibility between none, assistive and visible: the text alternative updates alongside the visual state.',
    controls: [
      choice('visibility', 'Visibility', 'visible', [
        'none',
        'assistive',
        'visible',
      ]),
    ],
    render(target, state) {
      const button = plainButton(target, 'Copy install', [
        ['value', 'pnpm add @warlockcode/warui'],
        ['text-alternative', String(state.visibility)],
      ]) as HTMLElement & {
        describe?: () => string;
        updateComplete: Promise<boolean>;
      };
      const info = stage(
        target,
        'output',
        '',
        'display:block;margin-top:0.5rem',
      );
      const refresh = () => {
        info.textContent = `Mode: ${String(state.visibility)} | describe(): ${button.describe?.() ?? ''}`;
      };
      void button.updateComplete.then(refresh);
      button.addEventListener('war-copy-state-change', refresh);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy install', [
      ['value', 'pnpm add @warlockcode/warui'],
      ['text-alternative', 'visible'],
    ]),
);
