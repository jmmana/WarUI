import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F03',
    title: 'Incremental updates and animation',
    description:
      'Applies incremental patches while reusing DOM nodes, allows disabling animations and supports pause/resume for live feeds.',
    expectedBehavior:
      'Click Apply patch or Pause/Resume: the button updates incrementally without rebuilding the DOM, and pausing buffers incoming changes.',
    controls: [
      toggle('animateUpdates', 'Animate updates', true),
      toggle('paused', 'Paused', false),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      let tick = 1;
      const attrs: [string, string | true][] = [
        ['value', `feed-tick-${tick}`],
        ['animation', 'pulse'],
      ];
      if (state.paused) attrs.push(['paused', true]);
      const el = copyButton(target, 'Copy live value', attrs);
      el.animateUpdates = Boolean(state.animateUpdates);

      const patchBtn = doc.createElement('button');
      patchBtn.type = 'button';
      patchBtn.textContent = 'Apply incremental patch';
      patchBtn.addEventListener('click', () => {
        tick += 1;
        (
          el as unknown as {
            applyUpdate: (p: { value: string; hint: string }) => void;
          }
        ).applyUpdate({
          value: `feed-tick-${tick}`,
          hint: `#${tick}`,
        });
      });

      const resumeBtn = doc.createElement('button');
      resumeBtn.type = 'button';
      resumeBtn.textContent = 'Resume queued updates';
      resumeBtn.addEventListener('click', () => {
        (el as unknown as { resume: () => void }).resume();
      });

      target.append(doc.createElement('br'), patchBtn, ' ', resumeBtn);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy live value', [
      ['value', 'feed-tick-1'],
      ['animation', 'pulse'],
    ]),
);
