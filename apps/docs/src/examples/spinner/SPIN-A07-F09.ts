import {
  action,
  card,
  choice,
  liveSpinner,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F09',
    title: 'Localized elapsed-time slow hint',
    description:
      'Reveals a polite localized slow-network hint (`"Taking longer than usual…"`) after `showElapsedAfterMs` milliseconds when a task runs slow, while fast tasks stay quiet.',
    expectedBehavior:
      'Fast completions (`< 2.5s`) never show the hint; slow tasks (`>= 2.5s`) reveal the localized hint politely via `aria-live="polite"`.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'es', 'fr'])],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['locale', String(locale)],
        ['show-elapsed-after-ms', '2500'],
        ['label-placement', 'bottom'],
        ['active', 'false'],
      ]);
      const status = paragraph(doc, 'Idle — start a slow or fast task.');
      status.style.fontSize = 'var(--war-font-size-xs)';
      let timer: ReturnType<typeof setTimeout> | undefined;
      const run = (durationMs: number, name: string): void => {
        clearTimeout(timer);
        status.textContent = `Running ${name}…`;
        void el.show();
        timer = setTimeout(() => {
          void el.hide();
          status.textContent = `Finished ${name}.`;
        }, durationMs);
      };
      target.append(
        card(
          doc,
          el,
          action(doc, 'Start Slow Task (5s)', () => run(5000, 'slow task (5s)')),
          action(doc, 'Finish Fast (500ms)', () => run(500, 'fast task (500ms)')),
        ),
        status,
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['show-elapsed-after-ms', '2500'],
      ['locale', 'es'],
      ['label-placement', 'bottom'],
    ]),
);
