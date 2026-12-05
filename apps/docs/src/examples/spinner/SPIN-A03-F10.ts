import {
  action,
  card,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';
import type { WarSpinnerHandle } from '@warlockcode/warui';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F10',
    title: 'Shared counting across callers',
    description:
      'Tracks overlapping callers with `acquire()` and `release()`. Each caller receives its own handle, double releases are ignored, and the spinner hides only when `count` returns to zero.',
    expectedBehavior:
      'Starting multiple tasks keeps the spinner visible and increments `count`; it hides when the last active task finishes.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['active', 'false'],
        ['label', 'Syncing'],
      ]);
      const status = paragraph(doc, 'count = 0 · visible = false');
      const syncStatus = (): void => {
        status.textContent = `count = ${spinner.count} · visible = ${spinner.visible}`;
      };
      spinner.addEventListener('war-countchange', syncStatus);
      spinner.addEventListener('war-show', syncStatus);
      spinner.addEventListener('war-hide', syncStatus);

      const handles: Record<string, WarSpinnerHandle | undefined> = {};
      const taskRow = (name: string): HTMLElement => {
        const group = doc.createElement('span');
        group.style.display = 'inline-flex';
        group.style.gap = 'var(--war-space-xs)';
        const startBtn = action(doc, `Start ${name}`, () => {
          if (handles[name] && !handles[name]?.released) return;
          handles[name] = spinner.acquire();
          syncStatus();
        });
        const finishBtn = action(doc, `Finish ${name}`, () => {
          handles[name]?.release();
          syncStatus();
        });
        group.append(startBtn, finishBtn);
        return group;
      };

      const wrapper = doc.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.gap = 'var(--war-space-sm)';
      wrapper.append(
        card(doc, spinner, status),
        taskRow('Task A'),
        taskRow('Task B'),
        taskRow('Task C'),
      );
      target.append(wrapper);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['active', 'false'],
      ['label', 'Syncing'],
    ]),
);
